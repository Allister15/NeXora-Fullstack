package com.project.NexoraBackend.nexora.auth.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration for the password-reset flow. Externalized to application.yml so the token lifetime
 * and the reset link target survive restarts and can differ per environment.
 */
@ConfigurationProperties(prefix = "nexora.auth.password-reset")
public record PasswordResetProperties(
		long tokenExpirationMs,
		String resetUrlBase
) {}
