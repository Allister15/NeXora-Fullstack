package com.project.NexoraBackend.nexora.auth.service.impl;

import com.project.NexoraBackend.nexora.auth.config.PasswordResetProperties;
import com.project.NexoraBackend.nexora.auth.dto.AuthResponse;
import com.project.NexoraBackend.nexora.auth.dto.ForgotPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.ForgotPasswordResponse;
import com.project.NexoraBackend.nexora.auth.dto.LoginRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterResponse;
import com.project.NexoraBackend.nexora.auth.dto.ResendOtpRequest;
import com.project.NexoraBackend.nexora.auth.dto.ResetPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.UserResponse;
import com.project.NexoraBackend.nexora.auth.dto.VerifyOtpRequest;
import com.project.NexoraBackend.nexora.auth.entity.RefreshToken;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.exception.AccountBannedException;
import com.project.NexoraBackend.nexora.auth.exception.AccountSuspendedException;
import com.project.NexoraBackend.nexora.auth.exception.EmailAlreadyExistsException;
import com.project.NexoraBackend.nexora.auth.exception.EmailNotVerifiedException;
import com.project.NexoraBackend.nexora.auth.mapper.UserMapper;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.JwtService;
import com.project.NexoraBackend.nexora.auth.security.JwtTokenType;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.auth.service.AuthService;
import com.project.NexoraBackend.nexora.auth.service.EmailVerificationService;
import com.project.NexoraBackend.nexora.auth.service.PasswordResetTokenService;
import com.project.NexoraBackend.nexora.auth.service.RefreshTokenService;
import com.project.NexoraBackend.nexora.email.service.EmailService;
import com.project.NexoraBackend.nexora.email.validation.EmailValidator;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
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
	private final EmailVerificationService emailVerificationService;
	private final EmailValidator emailValidator;
	private final EmailService emailService;
	private final UserMapper userMapper;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;
	private final AuthenticationManager authenticationManager;
	private final SecurityContextHelper securityContextHelper;

	// Validate the email is real (reject fakes up front), create/refresh an INACTIVE
	// account, and email a 6-digit OTP. No tokens are issued until the OTP is verified.
	@Override
	@Transactional
	public RegisterResponse register(RegisterRequest request) {
		String email = normalizeEmail(request.email());
		emailValidator.validate(email);

		String encodedPassword = passwordEncoder.encode(request.password());
		String ownerName = request.ownerName().trim();
		String businessName = request.businessName().trim();

		User user = userRepository.findByEmail(email)
				.map(existing -> {
					// A verified account already owns this email — genuine duplicate.
					if (existing.isEmailVerified()) {
						throw new EmailAlreadyExistsException(email);
					}
					// Never verified: let the caller re-register, refreshing their details.
					existing.updateRegistrationDetails(encodedPassword, ownerName, businessName);
					return existing;
				})
				.orElseGet(() -> userRepository.save(
						new User(email, encodedPassword, ownerName, businessName)));

		return issueAndSendOtp(user, "We've sent a 6-digit verification code to your email");
	}

	// Confirm the registration OTP, mark the email verified, and issue the token pair
	// — effectively the "activate account + log in" step.
	@Override
	@Transactional
	public AuthResponse verifyOtp(VerifyOtpRequest request) {
		String email = normalizeEmail(request.email());
		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User", email));

		emailVerificationService.verify(user, request.otp());
		user.verifyEmail();

		return buildAuthResponse(user);
	}

	// Re-issue a fresh OTP for an account still awaiting verification. Mirrors the
	// forgot-password response shape so the client never learns whether the email exists.
	@Override
	@Transactional
	public RegisterResponse resendOtp(ResendOtpRequest request) {
		String email = normalizeEmail(request.email());

		return userRepository.findByEmail(email)
				.filter(user -> !user.isEmailVerified())
				.map(user -> issueAndSendOtp(user, "A new verification code has been sent to your email"))
				.orElseGet(() -> new RegisterResponse(email,
						"If an unverified account exists for that email, a new code has been sent", null));
	}

	// Shared OTP issue + dispatch. devOtp is surfaced only when the active provider
	// doesn't actually deliver to the inbox (the "log" dev provider).
	private RegisterResponse issueAndSendOtp(User user, String message) {
		String otp = emailVerificationService.issue(user);
		emailService.sendVerificationOtpEmail(user.getEmail(), otp);

		String devOtp = emailService.deliversToRecipient() ? null : otp;
		return new RegisterResponse(user.getEmail(), message, devOtp);
	}

	// Let Spring's AuthenticationManager verify the email/password (against the
	// BCrypt hash), block banned/suspended/deleted/unverified accounts, then issue tokens.
	@Override
	@Transactional
	public AuthResponse login(LoginRequest request) {
		String email = normalizeEmail(request.email());

		try {
			authenticationManager.authenticate(
					new UsernamePasswordAuthenticationToken(email, request.password())
			);
		}
		catch (DisabledException ex) {
			// The provider rejects any account whose isEnabled() is false (see
			// NexoraUserDetails). Translate that generic signal into the precise,
			// user-facing reason the account can't sign in.
			User user = userRepository.findByEmail(email)
					.orElseThrow(() -> new ResourceNotFoundException("User", email));
			if (!user.isEmailVerified()) {
				throw new EmailNotVerifiedException();
			}
			ensureAccountUsable(user); // throws banned/suspended/deleted
			throw ex; // unreachable in practice
		}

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
