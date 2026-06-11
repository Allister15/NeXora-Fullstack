package com.project.NexoraBackend.nexora.auth.service;

import com.project.NexoraBackend.nexora.auth.config.PasswordResetProperties;
import com.project.NexoraBackend.nexora.auth.dto.ForgotPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.LoginRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterRequest;
import com.project.NexoraBackend.nexora.auth.dto.ResetPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.UserResponse;
import com.project.NexoraBackend.nexora.auth.entity.RefreshToken;
import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.exception.AccountBannedException;
import com.project.NexoraBackend.nexora.auth.exception.AccountSuspendedException;
import com.project.NexoraBackend.nexora.auth.exception.EmailAlreadyExistsException;
import com.project.NexoraBackend.nexora.auth.exception.InvalidPasswordResetTokenException;
import com.project.NexoraBackend.nexora.auth.mapper.UserMapper;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.JwtService;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.auth.security.JwtTokenType;
import com.project.NexoraBackend.nexora.auth.service.impl.AuthServiceImpl;
import com.project.NexoraBackend.nexora.auth.service.PasswordResetTokenService;
import com.project.NexoraBackend.nexora.auth.service.RefreshTokenService;
import com.project.NexoraBackend.nexora.email.service.EmailService;
import com.project.NexoraBackend.nexora.email.validation.EmailValidator;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

	@Mock
	private UserRepository userRepository;

	@Mock
	private RefreshTokenService refreshTokenService;

	@Mock
	private PasswordResetTokenService passwordResetTokenService;

	@Mock
	private PasswordResetProperties passwordResetProperties;

	@Mock
	private EmailVerificationService emailVerificationService;

	@Mock
	private EmailValidator emailValidator;

	@Mock
	private EmailService emailService;

	@Mock
	private UserMapper userMapper;

	@Mock
	private PasswordEncoder passwordEncoder;

	@Mock
	private JwtService jwtService;

	@Mock
	private AuthenticationManager authenticationManager;

	@Mock
	private SecurityContextHelper securityContextHelper;

	@InjectMocks
	private AuthServiceImpl authService;

	@Test
	void register_createsInactiveUserAndSendsOtp() {
		RegisterRequest request = new RegisterRequest(
				"Owner@Example.com",
				"Password1",
				"Nexora Shop",
				"Chris Nelson"
		);

		User savedUser = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");

		when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.empty());
		when(passwordEncoder.encode("Password1")).thenReturn("encoded");
		when(userRepository.save(any(User.class))).thenReturn(savedUser);
		when(emailVerificationService.issue(savedUser)).thenReturn("123456");

		var response = authService.register(request);

		// No tokens yet — the account is inactive until the OTP is verified.
		assertEquals("owner@example.com", response.email());
		// The mock EmailService doesn't deliver to a real inbox, so the dev OTP is echoed.
		assertEquals("123456", response.devOtp());
		verify(emailService).sendVerificationOtpEmail(eq("owner@example.com"), eq("123456"));
		verify(refreshTokenService, never()).issue(any(), any());
	}

	@Test
	void register_throwsWhenVerifiedEmailExists() {
		RegisterRequest request = new RegisterRequest(
				"owner@example.com",
				"Password1",
				"Nexora Shop",
				"Chris Nelson"
		);

		User existing = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");
		existing.verifyEmail();

		when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(existing));

		assertThrows(EmailAlreadyExistsException.class, () -> authService.register(request));
		verify(userRepository, never()).save(any());
		verify(emailVerificationService, never()).issue(any());
	}

	@Test
	void register_reissuesOtpForUnverifiedEmail() {
		RegisterRequest request = new RegisterRequest(
				"owner@example.com",
				"NewPass1",
				"New Shop",
				"New Owner"
		);

		// An account exists but was never verified — re-registering refreshes it and resends a code.
		User existing = new User("owner@example.com", "old-encoded", "Old Owner", "Old Shop");

		when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(existing));
		when(passwordEncoder.encode("NewPass1")).thenReturn("new-encoded");
		when(emailVerificationService.issue(existing)).thenReturn("654321");

		var response = authService.register(request);

		assertEquals("654321", response.devOtp());
		assertEquals("new-encoded", existing.getPassword());
		verify(emailService).sendVerificationOtpEmail(eq("owner@example.com"), eq("654321"));
		verify(userRepository, never()).save(any());
	}

	@Test
	void verifyOtp_confirmsCodeAndReturnsTokens() {
		User user = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");

		when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(user));
		when(jwtService.generateAccessToken(any(), anyString(), any())).thenReturn("access");
		when(jwtService.generateRefreshToken(any(), anyString(), any(UUID.class))).thenReturn("refresh");
		when(userMapper.toResponse(user)).thenReturn(
				new UserResponse(user.getId(), user.getEmail(), "Chris Nelson", "Nexora Shop", Instant.now())
		);

		var response = authService.verifyOtp(
				new com.project.NexoraBackend.nexora.auth.dto.VerifyOtpRequest("owner@example.com", "123456")
		);

		assertEquals("access", response.accessToken());
		assertTrue(user.isEmailVerified());
		verify(emailVerificationService).verify(user, "123456");
		verify(refreshTokenService).issue(eq(user), any(UUID.class));
	}

	@Test
	void logout_revokesRefreshToken() {
		String refreshToken = "refresh-token";
		UUID tokenId = UUID.randomUUID();

		when(jwtService.extractTokenId(refreshToken)).thenReturn(tokenId);

		authService.logout(refreshToken);

		verify(jwtService).validateToken(refreshToken, JwtTokenType.REFRESH);
		verify(refreshTokenService).revoke(tokenId);
	}

	@Test
	void refresh_rotatesTokens() {
		String refreshToken = "refresh-token";
		UUID tokenId = UUID.randomUUID();
		User user = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");
		RefreshToken storedToken = new RefreshToken(tokenId, user, Instant.now().plusSeconds(3600));

		when(jwtService.extractTokenId(refreshToken)).thenReturn(tokenId);
		when(refreshTokenService.validateActive(tokenId)).thenReturn(storedToken);
		when(jwtService.generateAccessToken(user.getId(), user.getEmail(), Role.USER)).thenReturn("new-access");
		when(jwtService.generateRefreshToken(any(), anyString(), any(UUID.class))).thenReturn("new-refresh");
		when(userMapper.toResponse(user)).thenReturn(
				new UserResponse(user.getId(), user.getEmail(), "Chris Nelson", "Nexora Shop", Instant.now())
		);

		var response = authService.refresh(refreshToken);

		assertEquals("new-access", response.accessToken());
		verify(refreshTokenService).revoke(tokenId);
		verify(refreshTokenService).issue(eq(user), any(UUID.class));
	}

	@Test
	void refresh_deniedWhenBanned() {
		String refreshToken = "refresh-token";
		UUID tokenId = UUID.randomUUID();
		User user = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");
		user.ban();
		RefreshToken storedToken = new RefreshToken(tokenId, user, Instant.now().plusSeconds(3600));

		when(jwtService.extractTokenId(refreshToken)).thenReturn(tokenId);
		when(refreshTokenService.validateActive(tokenId)).thenReturn(storedToken);

		assertThrows(AccountBannedException.class, () -> authService.refresh(refreshToken));
		verify(refreshTokenService, never()).revoke(tokenId);
	}

	@Test
	void login_authenticatesAndReturnsTokens() {
		LoginRequest request = new LoginRequest("owner@example.com", "Password1");
		User user = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");

		when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(user));
		when(jwtService.generateAccessToken(any(), anyString(), any())).thenReturn("access");
		when(jwtService.generateRefreshToken(any(), anyString(), any(UUID.class))).thenReturn("refresh");
		when(userMapper.toResponse(user)).thenReturn(
				new UserResponse(user.getId(), user.getEmail(), "Chris Nelson", "Nexora Shop", Instant.now())
		);

		var response = authService.login(request);

		assertEquals("access", response.accessToken());
		verify(authenticationManager).authenticate(any());
	}

	@Test
	void login_deniedWhenSuspended() {
		LoginRequest request = new LoginRequest("owner@example.com", "Password1");
		User user = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");
		user.suspend();

		when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(user));

		assertThrows(AccountSuspendedException.class, () -> authService.login(request));
		verify(refreshTokenService, never()).issue(any(), any());
	}

	@Test
	void login_deniedWhenBanned() {
		LoginRequest request = new LoginRequest("owner@example.com", "Password1");
		User user = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");
		user.ban();

		when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(user));

		assertThrows(AccountBannedException.class, () -> authService.login(request));
		verify(refreshTokenService, never()).issue(any(), any());
	}

	@Test
	void forgotPassword_issuesTokenAndEmailsLink_whenAccountActive() {
		User user = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");
		user.verifyEmail(); // only verified (active) accounts can reset their password

		when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(user));
		when(passwordResetTokenService.issue(user)).thenReturn("raw-token-123");
		when(passwordResetProperties.resetUrlBase()).thenReturn("http://localhost:5173/reset-password");

		var response = authService.forgotPassword(new ForgotPasswordRequest("Owner@Example.com"));

		assertNotNull(response.resetLink());
		assertTrue(response.resetLink().contains("raw-token-123"));
		verify(passwordResetTokenService).issue(user);
		verify(emailService).sendPasswordResetEmail(eq("owner@example.com"), contains("raw-token-123"));
	}

	@Test
	void forgotPassword_hidesLink_whenEmailDeliversToRecipient() {
		User user = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");
		user.verifyEmail();

		when(userRepository.findByEmail("owner@example.com")).thenReturn(Optional.of(user));
		when(passwordResetTokenService.issue(user)).thenReturn("raw-token-123");
		when(passwordResetProperties.resetUrlBase()).thenReturn("http://localhost:5173/reset-password");
		when(emailService.deliversToRecipient()).thenReturn(true);

		var response = authService.forgotPassword(new ForgotPasswordRequest("owner@example.com"));

		assertNull(response.resetLink());
		verify(emailService).sendPasswordResetEmail(eq("owner@example.com"), contains("raw-token-123"));
	}

	@Test
	void forgotPassword_returnsNoLink_whenEmailUnknown() {
		when(userRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());

		var response = authService.forgotPassword(new ForgotPasswordRequest("ghost@example.com"));

		assertNull(response.resetLink());
		verify(passwordResetTokenService, never()).issue(any());
		verify(emailService, never()).sendPasswordResetEmail(any(), any());
	}

	@Test
	void resetPassword_updatesPasswordAndRevokesSessions() {
		User user = new User("owner@example.com", "old-encoded", "Chris Nelson", "Nexora Shop");

		when(passwordResetTokenService.consume("raw-token")).thenReturn(user);
		when(passwordEncoder.encode("NewPass123")).thenReturn("new-encoded");
		when(userRepository.save(user)).thenReturn(user);

		authService.resetPassword(new ResetPasswordRequest("raw-token", "NewPass123"));

		assertEquals("new-encoded", user.getPassword());
		verify(userRepository).save(user);
		verify(refreshTokenService).revokeAllForUser(user.getId());
	}

	@Test
	void resetPassword_throwsAndSavesNothing_whenTokenInvalid() {
		when(passwordResetTokenService.consume("bad-token"))
				.thenThrow(new InvalidPasswordResetTokenException());

		assertThrows(
				InvalidPasswordResetTokenException.class,
				() -> authService.resetPassword(new ResetPasswordRequest("bad-token", "NewPass123"))
		);
		verify(userRepository, never()).save(any());
		verify(refreshTokenService, never()).revokeAllForUser(any());
	}

}
