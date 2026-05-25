package com.project.NexoraBackend.nexora.admin.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

import java.util.UUID;

public class UserNotBannedException extends NexoraException {

	public UserNotBannedException(UUID userId) {
		super("User is not banned: " + userId, "USER_NOT_BANNED");
	}

}
