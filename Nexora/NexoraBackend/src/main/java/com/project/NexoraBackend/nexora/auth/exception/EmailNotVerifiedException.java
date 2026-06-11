package com.project.NexoraBackend.nexora.auth.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

/**
 * Thrown on login when the account exists but its email has not yet been verified via the
 * registration OTP. Prompts the client to route the user back through OTP verification.
 */
public class EmailNotVerifiedException extends NexoraException {

	public EmailNotVerifiedException() {
		super("Please verify your email address before logging in", "EMAIL_NOT_VERIFIED");
	}

}
