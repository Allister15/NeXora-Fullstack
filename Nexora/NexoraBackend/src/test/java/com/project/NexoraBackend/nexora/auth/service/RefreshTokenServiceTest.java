package com.project.NexoraBackend.nexora.auth.service;

import com.project.NexoraBackend.nexora.auth.config.JwtProperties;
import com.project.NexoraBackend.nexora.auth.entity.RefreshToken;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.exception.InvalidRefreshTokenException;
import com.project.NexoraBackend.nexora.auth.repository.RefreshTokenRepository;
import com.project.NexoraBackend.nexora.auth.service.RefreshTokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RefreshTokenServiceTest {

	@Mock
	private RefreshTokenRepository refreshTokenRepository;

	private RefreshTokenService refreshTokenService;

	@BeforeEach
	void setUp() {
		refreshTokenService = new RefreshTokenService(
				refreshTokenRepository,
				new JwtProperties("test-secret", 900_000L, 604_800_000L)
		);
	}

	@Test
	void revoke_marksTokenRevoked() {
		UUID tokenId = UUID.randomUUID();
		User user = new User("owner@example.com", "hash", "Owner", "Business");
		RefreshToken refreshToken = new RefreshToken(tokenId, user, Instant.now().plusSeconds(3600));

		when(refreshTokenRepository.findByIdAndRevokedFalse(tokenId)).thenReturn(Optional.of(refreshToken));

		refreshTokenService.revoke(tokenId);

		ArgumentCaptor<RefreshToken> captor = ArgumentCaptor.forClass(RefreshToken.class);
		verify(refreshTokenRepository).save(captor.capture());
		assertTrue(captor.getValue().isRevoked());
	}

	@Test
	void validateActive_throwsForRevokedToken() {
		UUID tokenId = UUID.randomUUID();
		when(refreshTokenRepository.findByIdAndRevokedFalse(tokenId)).thenReturn(Optional.empty());

		assertThrows(InvalidRefreshTokenException.class, () -> refreshTokenService.validateActive(tokenId));
	}

}
