package com.project.NexoraBackend.nexora.auth.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class InvalidRefreshTokenException extends NexoraException {

	public InvalidRefreshTokenException() {
		super("Refresh token is invalid or has been revoked", "INVALID_REFRESH_TOKEN");
	}

}
