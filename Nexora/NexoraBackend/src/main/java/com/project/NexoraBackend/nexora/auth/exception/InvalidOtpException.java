package com.project.NexoraBackend.nexora.auth.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

/**
 * Thrown when a registration OTP is wrong, expired, already used, or has exceeded the allowed number
 * of attempts. The message is intentionally generic so it never reveals which of those was the case.
 */
public class InvalidOtpException extends NexoraException {

	public InvalidOtpException() {
		super("The verification code is invalid or has expired", "INVALID_OTP");
	}

}
