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

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

	private final ProductService productService;

	@GetMapping
	public ApiResponse<List<ProductResponse>> listProducts() {
		return ApiResponse.ok(productService.listProducts());
	}

	@GetMapping("/{id}")
	public ApiResponse<ProductResponse> getProduct(@PathVariable UUID id) {
		return ApiResponse.ok(productService.getProduct(id));
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ApiResponse<ProductResponse> createProduct(@Valid @RequestBody ProductRequest request) {
		return ApiResponse.ok("Product created", productService.createProduct(request));
	}

	@PutMapping("/{id}")
	public ApiResponse<ProductResponse> updateProduct(@PathVariable UUID id, @Valid @RequestBody ProductRequest request) {
		return ApiResponse.ok("Product updated", productService.updateProduct(id, request));
	}

	@PatchMapping("/{id}/restock")
	public ApiResponse<ProductResponse> restockProduct(@PathVariable UUID id, @Valid @RequestBody RestockRequest request) {
		return ApiResponse.ok("Stock increased", productService.restockProduct(id, request.quantity()));
	}

	@DeleteMapping("/{id}")
	public ApiResponse<Void> deleteProduct(@PathVariable UUID id) {
		productService.deleteProduct(id);
		return ApiResponse.ok("Product deleted", null);
	}

}
