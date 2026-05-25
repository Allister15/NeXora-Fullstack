package com.project.NexoraBackend.nexora.ai.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class AIUnavailableException extends NexoraException {

	public AIUnavailableException(String message) {
		super(message, "AI_UNAVAILABLE");
	}

}
