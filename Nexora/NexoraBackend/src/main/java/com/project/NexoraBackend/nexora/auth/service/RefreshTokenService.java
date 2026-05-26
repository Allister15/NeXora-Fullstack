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

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

	private final RefreshTokenRepository refreshTokenRepository;
	private final JwtProperties jwtProperties;

	@Transactional
	public RefreshToken issue(User user, UUID tokenId) {
		Instant expiresAt = Instant.now().plusMillis(jwtProperties.refreshTokenExpirationMs());
		return refreshTokenRepository.save(new RefreshToken(tokenId, user, expiresAt));
	}

	@Transactional(readOnly = true)
	public RefreshToken validateActive(UUID tokenId) {
		RefreshToken refreshToken = refreshTokenRepository.findByIdAndRevokedFalse(tokenId)
				.orElseThrow(InvalidRefreshTokenException::new);

		if (refreshToken.isExpired()) {
			throw new InvalidRefreshTokenException();
		}

		return refreshToken;
	}

	@Transactional
	public void revoke(UUID tokenId) {
		RefreshToken refreshToken = refreshTokenRepository.findByIdAndRevokedFalse(tokenId)
				.orElseThrow(InvalidRefreshTokenException::new);
		refreshToken.revoke();
		refreshTokenRepository.save(refreshToken);
	}

	@Transactional
	public void revokeAllForUser(UUID userId) {
		refreshTokenRepository.findAllByUser_IdAndRevokedFalse(userId)
				.forEach(RefreshToken::revoke);
	}

}
