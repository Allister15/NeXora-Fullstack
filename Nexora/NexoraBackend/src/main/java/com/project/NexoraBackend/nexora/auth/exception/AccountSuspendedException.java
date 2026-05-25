package com.project.NexoraBackend.nexora.auth.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class AccountSuspendedException extends NexoraException {

	public AccountSuspendedException() {
		super("Account is suspended", "FORBIDDEN");
	}

}
