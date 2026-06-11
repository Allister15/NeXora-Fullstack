package com.project.NexoraBackend.nexora.email.validation;

import com.project.NexoraBackend.nexora.email.validation.exception.InvalidEmailDomainException;

/**
 * Strategy abstraction over email authenticity checks. Implementations decide whether an address is
 * acceptable for registration (real provider / institution vs. fake or disposable domain).
 *
 * <p>Mirrors the {@code EmailService} pattern: callers depend only on this interface, so the policy
 * can be swapped (stricter, looser, MX-only, etc.) without modifying any service — Open/Closed.
 */
public interface EmailValidator {

	/**
	 * Validates the given address, throwing if it must be rejected.
	 *
	 * @throws InvalidEmailDomainException if the address is malformed or its domain is not allowed.
	 */
	void validate(String email);

}
