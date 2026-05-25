package com.project.NexoraBackend.nexora.admin.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class ProtectedAdminAccountException extends NexoraException {

	public ProtectedAdminAccountException() {
		super("Administrator accounts cannot be suspended, banned, or deleted", "FORBIDDEN");
	}

}
