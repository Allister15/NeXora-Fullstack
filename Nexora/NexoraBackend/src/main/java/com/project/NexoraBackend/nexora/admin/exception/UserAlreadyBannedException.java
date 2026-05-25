package com.project.NexoraBackend.nexora.admin.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

import java.util.UUID;

public class UserAlreadyBannedException extends NexoraException {

	public UserAlreadyBannedException(UUID userId) {
		super("User is already banned: " + userId, "USER_ALREADY_BANNED");
	}

}
