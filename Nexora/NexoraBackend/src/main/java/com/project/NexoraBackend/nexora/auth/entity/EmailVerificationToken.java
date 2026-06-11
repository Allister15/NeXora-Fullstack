package com.project.NexoraBackend.nexora.auth.entity;

import com.project.NexoraBackend.nexora.shared.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * A single-use, expiring 6-digit registration OTP. Mirrors {@link PasswordResetToken}: the raw code
 * is never stored — only its SHA-256 hash — and a per-token attempt counter guards against brute
 * force. Extends {@link BaseEntity} so {@code createdAt} can order the user's most recent OTP.
 */
@Entity
@Table(name = "email_verification_tokens", indexes = {
		@Index(name = "idx_email_verification_user", columnList = "user_id")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class EmailVerificationToken extends BaseEntity {

	@Column(name = "otp_hash", nullable = false, length = 128)
	private String otpHash;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(name = "expires_at", nullable = false)
	private Instant expiresAt;

	@Column(nullable = false)
	private boolean used;

	@Column(name = "attempt_count", nullable = false)
	private int attemptCount;

	public EmailVerificationToken(String otpHash, User user, Instant expiresAt) {
		this.otpHash = otpHash;
		this.user = user;
		this.expiresAt = expiresAt;
		this.used = false;
		this.attemptCount = 0;
	}

	public void markUsed() {
		this.used = true;
	}

	public void incrementAttempts() {
		this.attemptCount++;
	}

	public boolean isExpired() {
		return Instant.now().isAfter(expiresAt);
	}

}
