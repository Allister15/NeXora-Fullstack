package com.project.NexoraBackend.nexora.auth.security;

import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.shared.exception.UnauthorizedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class SecurityContextHelper {

	public UUID getCurrentUserId() {
		return currentUser().getId();
	}

	public Role getCurrentRole() {
		return currentUser().getRole();
	}

	private NexoraUserDetails currentUser() {
		var authentication = SecurityContextHolder.getContext().getAuthentication();

		if (authentication == null || !(authentication.getPrincipal() instanceof NexoraUserDetails userDetails)) {
			throw new UnauthorizedException("Authentication required");
		}

		return userDetails;
	}

}
