package com.project.NexoraBackend.nexora.auth.security;

import com.project.NexoraBackend.nexora.auth.config.JwtProperties;
import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.shared.exception.UnauthorizedException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {

	private final JwtProperties jwtProperties;
	private final SecretKey secretKey;

	public JwtService(JwtProperties jwtProperties) {
		this.jwtProperties = jwtProperties;
		this.secretKey = Keys.hmacShaKeyFor(jwtProperties.secret().getBytes(StandardCharsets.UTF_8));
	}

	public String generateAccessToken(UUID userId, String email, Role role) {
		return buildToken(userId, email, role, JwtTokenType.ACCESS, jwtProperties.accessTokenExpirationMs(), null);
	}

	public String generateRefreshToken(UUID userId, String email, UUID tokenId) {
		return buildToken(userId, email, null, JwtTokenType.REFRESH, jwtProperties.refreshTokenExpirationMs(), tokenId);
	}

	public UUID extractTokenId(String token) {
		String tokenId = parseClaims(token).getId();
		if (tokenId == null || tokenId.isBlank()) {
			throw new UnauthorizedException("Invalid or expired token");
		}
		return UUID.fromString(tokenId);
	}

	public UUID extractUserId(String token) {
		return UUID.fromString(parseClaims(token).getSubject());
	}

	public String extractEmail(String token) {
		return parseClaims(token).get("email", String.class);
	}

	public Role extractRole(String token) {
		String role = parseClaims(token).get("role", String.class);
		if (role == null || role.isBlank()) {
			throw new UnauthorizedException("Token is missing role claim");
		}
		return Role.valueOf(role);
	}

	public boolean isTokenValid(String token, JwtTokenType expectedType) {
		try {
			Claims claims = parseClaims(token);
			Date expiration = claims.getExpiration();
			JwtTokenType tokenType = JwtTokenType.valueOf(claims.get("type", String.class));
			return expiration.after(new Date()) && tokenType == expectedType;
		}
		catch (Exception ex) {
			return false;
		}
	}

	public void validateToken(String token, JwtTokenType expectedType) {
		if (!isTokenValid(token, expectedType)) {
			throw new UnauthorizedException("Invalid or expired token");
		}
	}

	private String buildToken(UUID userId, String email, Role role, JwtTokenType type, long expirationMs, UUID tokenId) {
		Date now = new Date();
		Date expiry = new Date(now.getTime() + expirationMs);

		var builder = Jwts.builder()
				.subject(userId.toString())
				.claim("email", email)
				.claim("type", type.name())
				.issuedAt(now)
				.expiration(expiry);

		if (role != null) {
			builder.claim("role", role.name());
		}

		if (tokenId != null) {
			builder.id(tokenId.toString());
		}

		return builder.signWith(secretKey).compact();
	}

	private Claims parseClaims(String token) {
		try {
			return Jwts.parser()
					.verifyWith(secretKey)
					.build()
					.parseSignedClaims(token)
					.getPayload();
		}
		catch (Exception ex) {
			throw new UnauthorizedException("Invalid or expired token");
		}
	}

}
