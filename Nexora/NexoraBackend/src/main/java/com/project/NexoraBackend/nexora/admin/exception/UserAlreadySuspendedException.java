package com.project.NexoraBackend.nexora.admin.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

import java.util.UUID;

public class UserAlreadySuspendedException extends NexoraException {

	public UserAlreadySuspendedException(UUID userId) {
		super("User is already suspended: " + userId, "USER_ALREADY_SUSPENDED");
	}

}
