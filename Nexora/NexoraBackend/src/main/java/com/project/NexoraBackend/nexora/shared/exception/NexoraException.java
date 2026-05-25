package com.project.NexoraBackend.nexora.shared.exception;

import lombok.Getter;

@Getter
public abstract class NexoraException extends RuntimeException {

	private final String errorCode;

	protected NexoraException(String message, String errorCode) {
		super(message);
		this.errorCode = errorCode;
	}

}
