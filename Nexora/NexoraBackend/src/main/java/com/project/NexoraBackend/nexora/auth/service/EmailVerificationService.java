package com.project.NexoraBackend.nexora.auth.service;

import com.project.NexoraBackend.nexora.auth.config.EmailVerificationProperties;
import com.project.NexoraBackend.nexora.auth.entity.EmailVerificationToken;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.exception.InvalidOtpException;
import com.project.NexoraBackend.nexora.auth.repository.EmailVerificationTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;

/**
 * Issues and verifies single-use, expiring 6-digit registration OTPs. Mirrors
 * {@link PasswordResetTokenService}: the raw code is returned to the caller (to email) but only its
 * SHA-256 hash is persisted, and each token carries an attempt counter to throttle brute force.
 */
@Service
@RequiredArgsConstructor
public class EmailVerificationService {

	private static final int OTP_BOUND = 900_000; // codes 100000..999999
	private static final int OTP_FLOOR = 100_000;

	private final EmailVerificationTokenRepository tokenRepository;
	private final EmailVerificationProperties properties;
	private final SecureRandom secureRandom = new SecureRandom();

	/**
	 * Invalidates any prior active OTPs for the user, then issues a new one.
	 *
	 * @return the raw 6-digit code to email to the user.
	 */
	@Transactional
	public String issue(User user) {
		tokenRepository.findAllByUser_IdAndUsedFalse(user.getId())
				.forEach(EmailVerificationToken::markUsed);

		String rawOtp = generateOtp();
		Instant expiresAt = Instant.now().plusMillis(properties.otpExpirationMs());
		tokenRepository.save(new EmailVerificationToken(sha256Hex(rawOtp), user, expiresAt));
		return rawOtp;
	}

	/**
	 * Validates a raw OTP for the user and marks it used on success.
	 *
	 * @throws InvalidOtpException if there is no active OTP, it has expired, the attempt limit is
	 *                             reached, or the code does not match.
	 */
	@Transactional
	public void verify(User user, String rawOtp) {
		EmailVerificationToken token = tokenRepository
				.findTopByUser_IdAndUsedFalseOrderByCreatedAtDesc(user.getId())
				.orElseThrow(InvalidOtpException::new);

		if (token.isExpired() || token.getAttemptCount() >= properties.maxAttempts()) {
			token.markUsed();
			throw new InvalidOtpException();
		}

		// Constant-time comparison of the stored hash against the supplied code's hash.
		boolean matches = MessageDigest.isEqual(
				token.getOtpHash().getBytes(StandardCharsets.UTF_8),
				sha256Hex(rawOtp).getBytes(StandardCharsets.UTF_8)
		);

		if (!matches) {
			token.incrementAttempts();
			throw new InvalidOtpException();
		}

		token.markUsed();
	}

	private String generateOtp() {
		return Integer.toString(OTP_FLOOR + secureRandom.nextInt(OTP_BOUND));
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
