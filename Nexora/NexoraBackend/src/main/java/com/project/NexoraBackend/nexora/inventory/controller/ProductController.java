package com.project.NexoraBackend.nexora.inventory.controller;

import com.project.NexoraBackend.nexora.inventory.dto.ProductRequest;
import com.project.NexoraBackend.nexora.inventory.dto.ProductResponse;
import com.project.NexoraBackend.nexora.inventory.dto.RestockRequest;
import com.project.NexoraBackend.nexora.inventory.service.ProductService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// CRUD + restock endpoints for the current user's inventory. Requires
// authentication; all logic and ownership checks live in ProductService.
@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

	private final ProductService productService;

	// List all of the current user's products.
	@GetMapping
	public ApiResponse<List<ProductResponse>> listProducts() {
		return ApiResponse.ok(productService.listProducts());
	}

	// Fetch a single product by id (scoped to the owner).
	@GetMapping("/{id}")
	public ApiResponse<ProductResponse> getProduct(@PathVariable UUID id) {
		return ApiResponse.ok(productService.getProduct(id));
	}

	// Create a new product (201 Created); enforces a unique SKU per user.
	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ApiResponse<ProductResponse> createProduct(@Valid @RequestBody ProductRequest request) {
		return ApiResponse.ok("Product created", productService.createProduct(request));
	}

	// Replace a product's details.
	@PutMapping("/{id}")
	public ApiResponse<ProductResponse> updateProduct(@PathVariable UUID id, @Valid @RequestBody ProductRequest request) {
		return ApiResponse.ok("Product updated", productService.updateProduct(id, request));
	}

	// Add stock to a product (PATCH = partial update of just the quantity).
	@PatchMapping("/{id}/restock")
	public ApiResponse<ProductResponse> restockProduct(@PathVariable UUID id, @Valid @RequestBody RestockRequest request) {
		return ApiResponse.ok("Stock increased", productService.restockProduct(id, request.quantity()));
	}

	// Delete a product (blocked by the service if it has recorded sales).
	@DeleteMapping("/{id}")
	public ApiResponse<Void> deleteProduct(@PathVariable UUID id) {
		productService.deleteProduct(id);
		return ApiResponse.ok("Product deleted", null);
	}

}
