package com.project.NexoraBackend.nexora.auth.service.impl;

import com.project.NexoraBackend.nexora.auth.config.PasswordResetProperties;
import com.project.NexoraBackend.nexora.auth.dto.AuthResponse;
import com.project.NexoraBackend.nexora.auth.dto.ForgotPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.ForgotPasswordResponse;
import com.project.NexoraBackend.nexora.auth.dto.LoginRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterRequest;
import com.project.NexoraBackend.nexora.auth.dto.ResetPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.UserResponse;
import com.project.NexoraBackend.nexora.auth.entity.RefreshToken;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.exception.AccountBannedException;
import com.project.NexoraBackend.nexora.auth.exception.AccountSuspendedException;
import com.project.NexoraBackend.nexora.auth.exception.EmailAlreadyExistsException;
import com.project.NexoraBackend.nexora.auth.mapper.UserMapper;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.JwtService;
import com.project.NexoraBackend.nexora.auth.security.JwtTokenType;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.auth.service.AuthService;
import com.project.NexoraBackend.nexora.auth.service.PasswordResetTokenService;
import com.project.NexoraBackend.nexora.auth.service.RefreshTokenService;
import com.project.NexoraBackend.nexora.email.service.EmailService;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

// Core authentication logic: registration, login, JWT token issuing/rotation,
// logout, profile lookup, and the forgot/reset-password flow.
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

	private final UserRepository userRepository;
	private final RefreshTokenService refreshTokenService;
	private final PasswordResetTokenService passwordResetTokenService;
	private final PasswordResetProperties passwordResetProperties;
	private final EmailService emailService;
	private final UserMapper userMapper;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;
	private final AuthenticationManager authenticationManager;
	private final SecurityContextHelper securityContextHelper;

	// Reject duplicate emails, BCrypt-hash the password, save the new USER, and
	// log them in by returning a fresh token pair.
	@Override
	@Transactional
	public AuthResponse register(RegisterRequest request) {
		String email = normalizeEmail(request.email());

		if (userRepository.existsByEmail(email)) {
			throw new EmailAlreadyExistsException(email);
		}

		User user = new User(
				email,
				passwordEncoder.encode(request.password()),
				request.ownerName().trim(),
				request.businessName().trim()
		);

		User savedUser = userRepository.save(user);
		return buildAuthResponse(savedUser);
	}

	// Let Spring's AuthenticationManager verify the email/password (against the
	// BCrypt hash), block banned/suspended/deleted accounts, then issue tokens.
	@Override
	@Transactional
	public AuthResponse login(LoginRequest request) {
		String email = normalizeEmail(request.email());

		authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(email, request.password())
		);

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User", email));

		ensureAccountUsable(user);

		return buildAuthResponse(user);
	}

	// Validate the refresh JWT and its stored record, revoke the old one, and
	// issue a brand-new pair (refresh-token rotation prevents replay).
	@Override
	@Transactional
	public AuthResponse refresh(String refreshTokenValue) {
		jwtService.validateToken(refreshTokenValue, JwtTokenType.REFRESH);
		UUID tokenId = jwtService.extractTokenId(refreshTokenValue);

		RefreshToken refreshToken = refreshTokenService.validateActive(tokenId);
		User user = refreshToken.getUser();

		ensureAccountUsable(user);

		refreshTokenService.revoke(tokenId);
		return buildAuthResponse(user);
	}

	@Override
	@Transactional
	public void logout(String refreshTokenValue) {
		jwtService.validateToken(refreshTokenValue, JwtTokenType.REFRESH);
		UUID tokenId = jwtService.extractTokenId(refreshTokenValue);
		refreshTokenService.revoke(tokenId);
	}

	@Override
	@Transactional(readOnly = true)
	public UserResponse getProfile() {
		UUID userId = securityContextHelper.getCurrentUserId();
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", userId.toString()));
		return userMapper.toResponse(user);
	}

	@Override
	@Transactional
	public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {
		String email = normalizeEmail(request.email());

		return userRepository.findByEmail(email)
				.filter(User::isActive)
				.map(user -> {
					String rawToken = passwordResetTokenService.issue(user);
					String resetLink = passwordResetProperties.resetUrlBase() + "?token=" + rawToken;
					emailService.sendPasswordResetEmail(user.getEmail(), resetLink);

					// When email actually reaches the user (SMTP), don't echo the link in the response.
					if (emailService.deliversToRecipient()) {
						return new ForgotPasswordResponse("A reset link has been sent to your email", null);
					}
					return new ForgotPasswordResponse("Password reset link generated", resetLink);
				})
				.orElseGet(() -> new ForgotPasswordResponse(
						"If an account exists for that email, a reset link has been sent", null));
	}

	// Consume the one-time reset token, set the new hashed password, and revoke
	// every existing refresh token so old sessions can't continue.
	@Override
	@Transactional
	public void resetPassword(ResetPasswordRequest request) {
		User user = passwordResetTokenService.consume(request.token());
		user.changePassword(passwordEncoder.encode(request.newPassword()));
		userRepository.save(user);
		refreshTokenService.revokeAllForUser(user.getId());
	}

	// Guard used by login/refresh: block banned, suspended, or deleted accounts.
	private void ensureAccountUsable(User user) {
		if (user.isBanned()) {
			throw new AccountBannedException();
		}
		if (user.isSuspended() || user.isDeleted()) {
			throw new AccountSuspendedException();
		}
	}

	// Builds the access + refresh JWTs (access carries the role claim) and
	// persists the refresh-token record before returning them with the user DTO.
	private AuthResponse buildAuthResponse(User user) {
		UUID refreshTokenId = UUID.randomUUID();
		String accessToken = jwtService.generateAccessToken(user.getId(), user.getEmail(), user.getRole());
		String refreshToken = jwtService.generateRefreshToken(user.getId(), user.getEmail(), refreshTokenId);

		refreshTokenService.issue(user, refreshTokenId);

		return new AuthResponse(
				accessToken,
				refreshToken,
				userMapper.toResponse(user)
		);
	}

	private String normalizeEmail(String email) {
		return email.trim().toLowerCase(Locale.ROOT);
	}

}
