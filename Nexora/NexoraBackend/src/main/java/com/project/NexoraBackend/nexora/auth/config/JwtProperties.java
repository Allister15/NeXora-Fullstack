package com.project.NexoraBackend.nexora.auth.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "nexora.jwt")
public record JwtProperties(
		String secret,
		long accessTokenExpirationMs,
		long refreshTokenExpirationMs
) {
}
