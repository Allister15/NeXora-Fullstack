package com.project.NexoraBackend.nexora.auth.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class EmailAlreadyExistsException extends NexoraException {

	public EmailAlreadyExistsException(String email) {
		super("Email is already registered: " + email, "EMAIL_ALREADY_EXISTS");
	}

}
