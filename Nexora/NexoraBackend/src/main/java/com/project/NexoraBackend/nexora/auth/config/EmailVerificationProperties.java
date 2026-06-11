package com.project.NexoraBackend.nexora.auth.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration for the registration email-verification (OTP) flow. Externalized to application.yml
 * so the code lifetime and brute-force lockout threshold can differ per environment.
 */
@ConfigurationProperties(prefix = "nexora.auth.email-verification")
public record EmailVerificationProperties(
		long otpExpirationMs,
		int maxAttempts
) {

	public EmailVerificationProperties {
		if (otpExpirationMs <= 0) {
			otpExpirationMs = 600_000L; // 10 minutes
		}
		if (maxAttempts <= 0) {
			maxAttempts = 5;
		}
	}

}
