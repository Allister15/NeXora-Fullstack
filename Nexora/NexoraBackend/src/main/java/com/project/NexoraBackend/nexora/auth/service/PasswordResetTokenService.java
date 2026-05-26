package com.project.NexoraBackend.nexora.auth.service;

import com.project.NexoraBackend.nexora.auth.config.PasswordResetProperties;
import com.project.NexoraBackend.nexora.auth.entity.PasswordResetToken;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.exception.InvalidPasswordResetTokenException;
import com.project.NexoraBackend.nexora.auth.repository.PasswordResetTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;

/**
 * Issues and consumes single-use password-reset tokens. The raw token is returned to the caller
 * (to embed in a reset link) but only its SHA-256 hash is persisted.
 */
@Service
@RequiredArgsConstructor
public class PasswordResetTokenService {

	private static final int TOKEN_BYTES = 32;

	private final PasswordResetTokenRepository passwordResetTokenRepository;
	private final PasswordResetProperties properties;
	private final SecureRandom secureRandom = new SecureRandom();

	/**
	 * Invalidates any prior active tokens for the user, then issues a new one.
	 *
	 * @return the raw (un-hashed) token to put in the reset link.
	 */
	@Transactional
	public String issue(User user) {
		passwordResetTokenRepository.findAllByUser_IdAndUsedFalse(user.getId())
				.forEach(PasswordResetToken::markUsed);

		String rawToken = generateRawToken();
		Instant expiresAt = Instant.now().plusMillis(properties.tokenExpirationMs());
		passwordResetTokenRepository.save(new PasswordResetToken(sha256Hex(rawToken), user, expiresAt));
		return rawToken;
	}

	/**
	 * Validates a raw token, marks it used, and returns its owner.
	 *
	 * @throws InvalidPasswordResetTokenException if the token is unknown, already used, or expired.
	 */
	@Transactional
	public User consume(String rawToken) {
		PasswordResetToken token = passwordResetTokenRepository
				.findByTokenHashAndUsedFalse(sha256Hex(rawToken))
				.orElseThrow(InvalidPasswordResetTokenException::new);

		if (token.isExpired()) {
			throw new InvalidPasswordResetTokenException();
		}

		token.markUsed();
		return token.getUser();
	}

	private String generateRawToken() {
		byte[] bytes = new byte[TOKEN_BYTES];
		secureRandom.nextBytes(bytes);
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
	}

	private String sha256Hex(String value) {
		try {
			byte[] hash = MessageDigest.getInstance("SHA-256")
					.digest(value.getBytes(StandardCharsets.UTF_8));
			StringBuilder sb = new StringBuilder(hash.length * 2);
			for (byte b : hash) {
				sb.append(Character.forDigit((b >> 4) & 0xF, 16));
				sb.append(Character.forDigit(b & 0xF, 16));
			}
			return sb.toString();
		}
		catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException("SHA-256 algorithm not available", e);
		}
	}

}
