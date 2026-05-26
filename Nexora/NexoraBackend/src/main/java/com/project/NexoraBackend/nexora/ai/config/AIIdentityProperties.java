package com.project.NexoraBackend.nexora.ai.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * Persistent, externalized identity for Nexora's AI companion.
 *
 * <p>Bound from {@code nexora.ai.identity.*} in application.yml so the identity
 * survives backend restarts, Docker rebuilds, and deployments. Defaults guarantee
 * the identity is never null or blank even if the configuration is missing.
 */
@ConfigurationProperties(prefix = "nexora.ai.identity")
public record AIIdentityProperties(
		@DefaultValue("Nova") String name,
		@DefaultValue("Business Intelligence Companion") String role
) {

	public AIIdentityProperties {
		if (name == null || name.isBlank()) {
			name = "Nova";
		}
		if (role == null || role.isBlank()) {
			role = "Business Intelligence Companion";
		}
	}
}
