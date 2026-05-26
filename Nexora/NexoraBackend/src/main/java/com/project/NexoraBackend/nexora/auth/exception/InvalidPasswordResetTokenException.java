package com.project.NexoraBackend.nexora.auth.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class InvalidPasswordResetTokenException extends NexoraException {

	public InvalidPasswordResetTokenException() {
		super("Password reset token is invalid or has expired", "INVALID_RESET_TOKEN");
	}

}
