package com.project.NexoraBackend.nexora.email.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * Configuration for the default {@code DomainEmailValidator}. Externalized so the block/allow lists
 * and the (network-dependent) MX lookup can be tuned per environment without code changes.
 *
 * @param blockedDomains  fake/placeholder/disposable domains that are always rejected.
 * @param allowedProviders reputable mailbox providers that are always accepted (no MX lookup needed).
 * @param mxCheckEnabled  when true, non-allowlisted, non-institutional domains must have DNS MX
 *                        records; when false (e.g. offline dev / tests) such domains are accepted.
 */
@ConfigurationProperties(prefix = "nexora.email.validation")
public record EmailValidationProperties(
		List<String> blockedDomains,
		List<String> allowedProviders,
		boolean mxCheckEnabled
) {

	private static final List<String> DEFAULT_BLOCKED = List.of(
			"example.com", "example.org", "example.net", "test.com", "test.net",
			"mailinator.com", "yopmail.com", "guerrillamail.com", "10minutemail.com",
			"tempmail.com", "temp-mail.org", "trashmail.com", "throwawaymail.com",
			"sharklasers.com", "getnada.com", "maildrop.cc", "fakeinbox.com",
			"dispostable.com", "mailnesia.com", "spam4.me", "fake.com", "invalid.com"
	);

	private static final List<String> DEFAULT_ALLOWED = List.of(
			"gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.uk", "ymail.com",
			"icloud.com", "me.com", "mac.com", "outlook.com", "hotmail.com", "live.com",
			"msn.com", "proton.me", "protonmail.com", "aol.com", "zoho.com", "gmx.com"
	);

	public EmailValidationProperties {
		if (blockedDomains == null || blockedDomains.isEmpty()) {
			blockedDomains = DEFAULT_BLOCKED;
		}
		if (allowedProviders == null || allowedProviders.isEmpty()) {
			allowedProviders = DEFAULT_ALLOWED;
		}
	}

}
