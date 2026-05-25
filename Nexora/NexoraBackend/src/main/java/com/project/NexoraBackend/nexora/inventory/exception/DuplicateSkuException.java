package com.project.NexoraBackend.nexora.inventory.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class DuplicateSkuException extends NexoraException {

	public DuplicateSkuException(String sku) {
		super("SKU already exists for this account: " + sku, "DUPLICATE_SKU");
	}

}
