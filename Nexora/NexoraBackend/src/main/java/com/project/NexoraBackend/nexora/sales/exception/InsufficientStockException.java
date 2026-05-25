package com.project.NexoraBackend.nexora.sales.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class InsufficientStockException extends NexoraException {

	public InsufficientStockException() {
		super("Sale quantity exceeds available inventory", "INSUFFICIENT_STOCK");
	}

}
