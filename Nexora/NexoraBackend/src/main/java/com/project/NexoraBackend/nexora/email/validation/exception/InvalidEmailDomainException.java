package com.project.NexoraBackend.nexora.email.validation.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

/**
 * Thrown when an email address is malformed or its domain is rejected by the active
 * {@code EmailValidator} (placeholder/disposable domain, or a domain with no mail servers).
 */
public class InvalidEmailDomainException extends NexoraException {

	public InvalidEmailDomainException(String message) {
		super(message, "INVALID_EMAIL_DOMAIN");
	}

}
