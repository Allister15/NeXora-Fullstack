package com.project.NexoraBackend.nexora.shared.exception;

public class UnauthorizedException extends NexoraException {

	public UnauthorizedException(String message) {
		super(message, "UNAUTHORIZED");
	}

}
