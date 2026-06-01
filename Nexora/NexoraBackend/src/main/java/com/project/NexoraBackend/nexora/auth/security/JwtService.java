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

// Creates and parses the signed JWTs. Access tokens carry the user id, email and
// role; refresh tokens carry a token id (jti) used to revoke them server-side.
@Service
public class JwtService {

	private final JwtProperties jwtProperties;
	private final SecretKey secretKey;

	// Derives the HMAC signing key from the configured secret.
	public JwtService(JwtProperties jwtProperties) {
		this.jwtProperties = jwtProperties;
		this.secretKey = Keys.hmacShaKeyFor(jwtProperties.secret().getBytes(StandardCharsets.UTF_8));
	}

	// Short-lived token used on every authenticated request; includes the role claim.
	public String generateAccessToken(UUID userId, String email, Role role) {
		return buildToken(userId, email, role, JwtTokenType.ACCESS, jwtProperties.accessTokenExpirationMs(), null);
	}

	// Long-lived token used only to obtain new access tokens; tagged with a token id.
	public String generateRefreshToken(UUID userId, String email, UUID tokenId) {
		return buildToken(userId, email, null, JwtTokenType.REFRESH, jwtProperties.refreshTokenExpirationMs(), tokenId);
	}

	// Reads the refresh token's id (jti) — the key used to look it up and revoke it.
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

	// True only if the signature verifies, the token hasn't expired, and its
	// "type" matches what's expected (ACCESS vs REFRESH).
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

	// Same check as isTokenValid but throws when invalid (for call sites that
	// must fail loudly, e.g. refresh/logout).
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
