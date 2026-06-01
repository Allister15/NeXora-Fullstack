package com.project.NexoraBackend.nexora.auth.service;

import com.project.NexoraBackend.nexora.auth.config.JwtProperties;
import com.project.NexoraBackend.nexora.auth.entity.RefreshToken;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.exception.InvalidRefreshTokenException;
import com.project.NexoraBackend.nexora.auth.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

// Persists refresh tokens so they can be revoked server-side (logout, rotation,
// password reset). A token is "active" only if it exists, isn't revoked, and
// hasn't expired — this is what makes JWT logout actually possible.
@Service
@RequiredArgsConstructor
public class RefreshTokenService {

	private final RefreshTokenRepository refreshTokenRepository;
	private final JwtProperties jwtProperties;

	// Store a new refresh-token record with an expiry derived from config.
	@Transactional
	public RefreshToken issue(User user, UUID tokenId) {
		Instant expiresAt = Instant.now().plusMillis(jwtProperties.refreshTokenExpirationMs());
		return refreshTokenRepository.save(new RefreshToken(tokenId, user, expiresAt));
	}

	// Confirm the token still exists, isn't revoked, and isn't expired.
	@Transactional(readOnly = true)
	public RefreshToken validateActive(UUID tokenId) {
		RefreshToken refreshToken = refreshTokenRepository.findByIdAndRevokedFalse(tokenId)
				.orElseThrow(InvalidRefreshTokenException::new);

		if (refreshToken.isExpired()) {
			throw new InvalidRefreshTokenException();
		}

		return refreshToken;
	}

	// Invalidate a single token (logout / rotation).
	@Transactional
	public void revoke(UUID tokenId) {
		RefreshToken refreshToken = refreshTokenRepository.findByIdAndRevokedFalse(tokenId)
				.orElseThrow(InvalidRefreshTokenException::new);
		refreshToken.revoke();
		refreshTokenRepository.save(refreshToken);
	}

	// Invalidate every active token for a user (used after a password reset).
	@Transactional
	public void revokeAllForUser(UUID userId) {
		refreshTokenRepository.findAllByUser_IdAndRevokedFalse(userId)
				.forEach(RefreshToken::revoke);
	}

}
