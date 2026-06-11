package com.project.NexoraBackend.nexora.email.validation.impl;

import com.project.NexoraBackend.nexora.email.config.EmailValidationProperties;
import com.project.NexoraBackend.nexora.email.validation.EmailValidator;
import com.project.NexoraBackend.nexora.email.validation.exception.InvalidEmailDomainException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import javax.naming.NamingException;
import javax.naming.directory.Attribute;
import javax.naming.directory.Attributes;
import javax.naming.directory.InitialDirContext;
import java.util.Hashtable;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Default {@link EmailValidator}: rejects fake/placeholder/disposable domains and accepts an address
 * only when it belongs to a reputable provider, an institution (school/university TLDs), or a custom
 * domain that actually publishes mail servers (DNS MX records). Driven entirely by externalized
 * {@link EmailValidationProperties}, so the policy is closed for modification but open via config.
 */
@Service
public class DomainEmailValidator implements EmailValidator {

	private static final Logger log = LoggerFactory.getLogger(DomainEmailValidator.class);

	// Basic, pragmatic shape check (Jakarta @Email on the DTO already does the strict RFC pass).
	private static final Pattern EMAIL_SHAPE =
			Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

	// Institutional / academic domains, e.g. mit.edu, up.edu.ph, ox.ac.uk, u-tokyo.ac.jp.
	private static final Pattern INSTITUTIONAL =
			Pattern.compile(".*\\.(edu|ac|edu\\.[a-z]{2}|ac\\.[a-z]{2})$");

	private final Set<String> blockedDomains;
	private final Set<String> allowedProviders;
	private final boolean mxCheckEnabled;

	public DomainEmailValidator(EmailValidationProperties properties) {
		this.blockedDomains = toLowerSet(properties.blockedDomains());
		this.allowedProviders = toLowerSet(properties.allowedProviders());
		this.mxCheckEnabled = properties.mxCheckEnabled();
	}

	@Override
	public void validate(String email) {
		if (email == null || email.isBlank()) {
			throw new InvalidEmailDomainException("Email is required");
		}

		String normalized = email.trim().toLowerCase(Locale.ROOT);
		if (!EMAIL_SHAPE.matcher(normalized).matches()) {
			throw new InvalidEmailDomainException("Please enter a valid email address");
		}

		String domain = normalized.substring(normalized.lastIndexOf('@') + 1);

		if (blockedDomains.contains(domain)) {
			throw new InvalidEmailDomainException(
					"Please use a real email address — disposable or placeholder domains are not allowed");
		}

		// Trusted providers and institutions are accepted without a network lookup.
		if (allowedProviders.contains(domain) || INSTITUTIONAL.matcher(domain).matches()) {
			return;
		}

		// Any other domain must prove it can actually receive mail.
		if (mxCheckEnabled && !hasMailExchanger(domain)) {
			throw new InvalidEmailDomainException(
					"That email domain does not appear to accept mail. Please use a valid email address");
		}
	}

	// True if the domain publishes MX records (or at least an A record as a fallback, since some
	// small domains accept mail on their root host without an explicit MX).
	private boolean hasMailExchanger(String domain) {
		try {
			Hashtable<String, String> env = new Hashtable<>();
			env.put("java.naming.factory.initial", "com.sun.jndi.dns.DnsContextFactory");
			env.put("com.sun.jndi.dns.timeout.initial", "2000");
			env.put("com.sun.jndi.dns.timeout.retries", "1");

			InitialDirContext ctx = new InitialDirContext(env);
			try {
				Attributes attrs = ctx.getAttributes(domain, new String[]{"MX", "A"});
				Attribute mx = attrs.get("MX");
				if (mx != null && mx.size() > 0) {
					return true;
				}
				Attribute a = attrs.get("A");
				return a != null && a.size() > 0;
			}
			finally {
				ctx.close();
			}
		}
		catch (NamingException e) {
			// No records / domain does not resolve.
			log.debug("MX lookup failed for domain '{}': {}", domain, e.getMessage());
			return false;
		}
	}

	private static Set<String> toLowerSet(java.util.List<String> values) {
		return values.stream()
				.map(v -> v.trim().toLowerCase(Locale.ROOT))
				.collect(java.util.stream.Collectors.toUnmodifiableSet());
	}

}
