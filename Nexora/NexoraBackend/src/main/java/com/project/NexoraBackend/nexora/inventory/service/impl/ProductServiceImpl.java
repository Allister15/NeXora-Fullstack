package com.project.NexoraBackend.nexora.inventory.service.impl;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.inventory.dto.ProductRequest;
import com.project.NexoraBackend.nexora.inventory.dto.ProductResponse;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.exception.DuplicateSkuException;
import com.project.NexoraBackend.nexora.inventory.exception.ProductInUseException;
import com.project.NexoraBackend.nexora.inventory.exception.ProductNotFoundException;
import com.project.NexoraBackend.nexora.inventory.mapper.ProductMapper;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.inventory.service.ProductService;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

// Inventory business logic. Every operation is scoped to the current user, SKUs
// are unique per user, and the Product entity enforces its own pricing/stock rules.
@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

	private final ProductRepository productRepository;
	private final UserRepository userRepository;
	private final ProductMapper productMapper;
	private final SecurityContextHelper securityContextHelper;
	private final SaleTransactionRepository saleTransactionRepository;

	@Override
	@Transactional(readOnly = true)
	public List<ProductResponse> listProducts() {
		UUID userId = securityContextHelper.getCurrentUserId();
		return productRepository.findAllByUser_Id(userId).stream()
				.map(productMapper::toResponse)
				.toList();
	}

	@Override
	@Transactional(readOnly = true)
	public ProductResponse getProduct(UUID productId) {
		Product product = findOwnedProduct(productId);
		return productMapper.toResponse(product);
	}

	// Create a product after rejecting a SKU already used by this user.
	@Override
	@Transactional
	public ProductResponse createProduct(ProductRequest request) {
		UUID userId = securityContextHelper.getCurrentUserId();
		String sku = normalizeSku(request.sku());

		if (productRepository.existsByUser_IdAndSku(userId, sku)) {
			throw new DuplicateSkuException(sku);
		}

		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", userId.toString()));

		Product product = new Product(
				user,
				request.name().trim(),
				sku,
				request.costPrice(),
				request.sellingPrice(),
				request.quantity(),
				request.minimumThreshold(),
				trimToNull(request.category()),
				trimToNull(request.description())
		);

		return productMapper.toResponse(productRepository.save(product));
	}

	@Override
	@Transactional
	public ProductResponse updateProduct(UUID productId, ProductRequest request) {
		UUID userId = securityContextHelper.getCurrentUserId();
		Product product = findOwnedProduct(productId);
		String sku = normalizeSku(request.sku());

		if (productRepository.existsByUser_IdAndSkuAndIdNot(userId, sku, productId)) {
			throw new DuplicateSkuException(sku);
		}

		product.updateDetails(
				request.name().trim(),
				sku,
				request.costPrice(),
				request.sellingPrice(),
				request.quantity(),
				request.minimumThreshold(),
				trimToNull(request.category()),
				trimToNull(request.description())
		);

		return productMapper.toResponse(product);
	}

	// Add stock; the entity's increaseStock() rejects non-positive amounts.
	@Override
	@Transactional
	public ProductResponse restockProduct(UUID productId, int quantity) {
		Product product = findOwnedProduct(productId);
		product.increaseStock(quantity);
		return productMapper.toResponse(product);
	}

	// Delete a product, but block it if any sale references it so transaction
	// history (and the FK) stays intact — returns a clean 409 instead.
	@Override
	@Transactional
	public void deleteProduct(UUID productId) {
		Product product = findOwnedProduct(productId);

		if (saleTransactionRepository.existsByProduct_Id(productId)) {
			throw new ProductInUseException(productId);
		}

		productRepository.delete(product);
	}

	// Loads a product only if it belongs to the current user (prevents one user
	// from touching another's products); otherwise 404.
	private Product findOwnedProduct(UUID productId) {
		UUID userId = securityContextHelper.getCurrentUserId();
		return productRepository.findByIdAndUser_Id(productId, userId)
				.orElseThrow(() -> new ProductNotFoundException(productId));
	}

	// SKUs are stored normalized (trimmed + upper-case) for consistent uniqueness.
	private String normalizeSku(String sku) {
		return sku.trim().toUpperCase();
	}

	private String trimToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}

}
