package com.project.NexoraBackend.nexora.inventory.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

import java.util.UUID;

/**
 * Raised when a product cannot be deleted because it is still referenced by recorded sales.
 * Deleting it would orphan or destroy transaction history, so the operation is rejected.
 */
public class ProductInUseException extends NexoraException {

	public ProductInUseException(UUID productId) {
		super(
				"This product has recorded sales and cannot be deleted",
				"PRODUCT_IN_USE"
		);
	}

}
