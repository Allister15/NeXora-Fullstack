package com.project.NexoraBackend.nexora.auth.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

public class AccountBannedException extends NexoraException {

	public AccountBannedException() {
		super("Account is banned", "FORBIDDEN");
	}

}
