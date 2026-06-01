package com.project.NexoraBackend.nexora.inventory.service;

import com.project.NexoraBackend.nexora.inventory.dto.ProductRequest;
import com.project.NexoraBackend.nexora.inventory.dto.ProductResponse;

import java.util.List;
import java.util.UUID;

// Contract for inventory operations. Controllers depend on this abstraction,
// not the concrete impl, which keeps them decoupled and easy to test/mock.
public interface ProductService {

	List<ProductResponse> listProducts();

	ProductResponse getProduct(UUID productId);

	ProductResponse createProduct(ProductRequest request);

	ProductResponse updateProduct(UUID productId, ProductRequest request);

	ProductResponse restockProduct(UUID productId, int quantity);

	void deleteProduct(UUID productId);

}
