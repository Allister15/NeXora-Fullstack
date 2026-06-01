package com.project.NexoraBackend.nexora.auth.security;

import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.shared.exception.UnauthorizedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.UUID;

// Convenience accessor used throughout the services to read "who is calling".
// It pulls the authenticated principal out of Spring Security's context so
// services can scope data to the current user without touching HTTP details.
@Component
public class SecurityContextHelper {

	// The current user's id — used everywhere to scope queries to their own data.
	public UUID getCurrentUserId() {
		return currentUser().getId();
	}

	// The current user's role — used by admin services to enforce ADMIN access.
	public Role getCurrentRole() {
		return currentUser().getRole();
	}

	// Extracts the NexoraUserDetails principal, or throws if no one is authenticated.
	private NexoraUserDetails currentUser() {
		var authentication = SecurityContextHolder.getContext().getAuthentication();

		if (authentication == null || !(authentication.getPrincipal() instanceof NexoraUserDetails userDetails)) {
			throw new UnauthorizedException("Authentication required");
		}

		return userDetails;
	}

}
