package com.project.NexoraBackend.nexora.auth.security;

import com.project.NexoraBackend.nexora.auth.config.JwtProperties;
import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.security.JwtService;
import com.project.NexoraBackend.nexora.auth.security.JwtTokenType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtServiceTest {

	private JwtService jwtService;
	private final UUID userId = UUID.randomUUID();

	@BeforeEach
	void setUp() {
		jwtService = new JwtService(new JwtProperties(
				"test-secret-key-at-least-256-bits-for-hmac-sha256-algorithm!!",
				900_000L,
				604_800_000L
		));
	}

	@Test
	void generatesAndValidatesAccessToken() {
		String token = jwtService.generateAccessToken(userId, "owner@nexora.test", Role.USER);

		assertTrue(jwtService.isTokenValid(token, JwtTokenType.ACCESS));
		assertEquals(userId, jwtService.extractUserId(token));
		assertEquals("owner@nexora.test", jwtService.extractEmail(token));
	}

	@Test
	void accessTokenCarriesRoleClaim() {
		String token = jwtService.generateAccessToken(userId, "admin@nexora.com", Role.ADMIN);

		assertEquals(Role.ADMIN, jwtService.extractRole(token));
	}

	@Test
	void refreshTokenHasRefreshType() {
		String token = jwtService.generateRefreshToken(userId, "owner@nexora.test", UUID.randomUUID());

		assertTrue(jwtService.isTokenValid(token, JwtTokenType.REFRESH));
	}

}
