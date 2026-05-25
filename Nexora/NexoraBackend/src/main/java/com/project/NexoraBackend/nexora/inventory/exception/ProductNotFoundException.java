package com.project.NexoraBackend.nexora.inventory.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

import java.util.UUID;

public class ProductNotFoundException extends NexoraException {

	public ProductNotFoundException(UUID productId) {
		super("Product not found: " + productId, "PRODUCT_NOT_FOUND");
	}

}
