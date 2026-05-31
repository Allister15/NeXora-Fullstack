package com.project.NexoraBackend.nexora.inventory.service;

import com.project.NexoraBackend.nexora.inventory.dto.ProductResponse;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.inventory.service.impl.ProductServiceImpl;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.inventory.dto.ProductRequest;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.exception.DuplicateSkuException;
import com.project.NexoraBackend.nexora.inventory.exception.ProductInUseException;
import com.project.NexoraBackend.nexora.inventory.exception.ProductNotFoundException;
import com.project.NexoraBackend.nexora.inventory.mapper.ProductMapper;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

	@Mock
	private ProductRepository productRepository;

	@Mock
	private UserRepository userRepository;

	@Mock
	private ProductMapper productMapper;

	@Mock
	private SecurityContextHelper securityContextHelper;

	@Mock
	private SaleTransactionRepository saleTransactionRepository;

	@InjectMocks
	private ProductServiceImpl productService;

	private final UUID userId = UUID.randomUUID();

	@Test
	void createProduct_savesProductForCurrentUser() {
		ProductRequest request = new ProductRequest(
				"Widget",
				"sku-100",
				new BigDecimal("100"),
				new BigDecimal("150"),
				10,
				2,
				"General",
				"Test item"
		);
		User user = new User("owner@example.com", "hash", "Owner", "Business");

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(productRepository.existsByUser_IdAndSku(userId, "SKU-100")).thenReturn(false);
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));
		when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));
		when(productMapper.toResponse(any(Product.class))).thenReturn(sampleResponse());

		productService.createProduct(request);

		verify(productRepository).save(any(Product.class));
	}

	@Test
	void createProduct_throwsWhenSkuExists() {
		ProductRequest request = new ProductRequest(
				"Widget",
				"sku-100",
				new BigDecimal("100"),
				new BigDecimal("150"),
				10,
				2,
				"General",
				null
		);

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(productRepository.existsByUser_IdAndSku(userId, "SKU-100")).thenReturn(true);

		assertThrows(DuplicateSkuException.class, () -> productService.createProduct(request));
		verify(productRepository, never()).save(any());
	}

	@Test
	void getProduct_throwsWhenNotOwned() {
		UUID productId = UUID.randomUUID();

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(productRepository.findByIdAndUser_Id(productId, userId)).thenReturn(Optional.empty());

		assertThrows(ProductNotFoundException.class, () -> productService.getProduct(productId));
	}

	@Test
	void restockProduct_increasesStock() {
		UUID productId = UUID.randomUUID();
		User user = new User("owner@example.com", "hash", "Owner", "Business");
		Product product = new Product(
				user,
				"Widget",
				"SKU-1",
				new BigDecimal("100"),
				new BigDecimal("150"),
				2,
				5,
				null,
				null
		);

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(productRepository.findByIdAndUser_Id(productId, userId)).thenReturn(Optional.of(product));
		when(productMapper.toResponse(product)).thenReturn(sampleResponse());

		productService.restockProduct(productId, 10);

		assertEquals(12, product.getQuantity());
	}

	@Test
	void deleteProduct_removesOwnedProduct() {
		UUID productId = UUID.randomUUID();
		User user = new User("owner@example.com", "hash", "Owner", "Business");
		Product product = new Product(
				user,
				"Widget",
				"SKU-1",
				new BigDecimal("100"),
				new BigDecimal("150"),
				5,
				1,
				null,
				null
		);

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(productRepository.findByIdAndUser_Id(productId, userId)).thenReturn(Optional.of(product));
		when(saleTransactionRepository.existsByProduct_Id(productId)).thenReturn(false);

		productService.deleteProduct(productId);

		verify(productRepository).delete(product);
	}

	@Test
	void deleteProduct_throwsWhenProductHasSales() {
		UUID productId = UUID.randomUUID();
		User user = new User("owner@example.com", "hash", "Owner", "Business");
		Product product = new Product(
				user,
				"Widget",
				"SKU-1",
				new BigDecimal("100"),
				new BigDecimal("150"),
				5,
				1,
				null,
				null
		);

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(productRepository.findByIdAndUser_Id(productId, userId)).thenReturn(Optional.of(product));
		when(saleTransactionRepository.existsByProduct_Id(productId)).thenReturn(true);

		assertThrows(ProductInUseException.class, () -> productService.deleteProduct(productId));
		verify(productRepository, never()).delete(any(Product.class));
	}

	private ProductResponse sampleResponse() {
		return new ProductResponse(
				UUID.randomUUID(),
				"Widget",
				"SKU-100",
				new BigDecimal("100"),
				new BigDecimal("150"),
				10,
				2,
				"General",
				"Test item",
				false,
				new BigDecimal("1000"),
				Instant.now(),
				Instant.now()
		);
	}

}
