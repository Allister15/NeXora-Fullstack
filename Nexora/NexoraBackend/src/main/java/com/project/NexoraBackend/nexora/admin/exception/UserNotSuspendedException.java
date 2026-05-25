package com.project.NexoraBackend.nexora.admin.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

import java.util.UUID;

public class UserNotSuspendedException extends NexoraException {

	public UserNotSuspendedException(UUID userId) {
		super("User is not suspended: " + userId, "USER_NOT_SUSPENDED");
	}

}
