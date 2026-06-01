package com.project.NexoraBackend.nexora.shared.exception;

import lombok.Getter;

// Base class for all domain (business) exceptions. Each subclass supplies a
// human-readable message plus a stable errorCode that GlobalExceptionHandler
// maps to an HTTP status. Being unchecked (RuntimeException) keeps service code clean.
@Getter
public abstract class NexoraException extends RuntimeException {

	// Machine-readable code (e.g. "DUPLICATE_SKU") used to pick the HTTP status.
	private final String errorCode;

	protected NexoraException(String message, String errorCode) {
		super(message);
		this.errorCode = errorCode;
	}

}
