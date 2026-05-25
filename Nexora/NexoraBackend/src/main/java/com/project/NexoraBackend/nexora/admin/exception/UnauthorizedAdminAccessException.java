package com.project.NexoraBackend.nexora.admin.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class UnauthorizedAdminAccessException extends NexoraException {

	public UnauthorizedAdminAccessException() {
		super("Administrator privileges are required", "FORBIDDEN");
	}

}
