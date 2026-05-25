package com.project.NexoraBackend.nexora.auth.service;

import com.project.NexoraBackend.nexora.auth.dto.LoginRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterRequest;
import com.project.NexoraBackend.nexora.auth.dto.UserResponse;
import com.project.NexoraBackend.nexora.auth.entity.RefreshToken;
import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.exception.AccountBannedException;
import com.project.NexoraBackend.nexora.auth.exception.AccountSuspendedException;
import com.project.NexoraBackend.nexora.auth.exception.EmailAlreadyExistsException;
import com.project.NexoraBackend.nexora.auth.mapper.UserMapper;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.JwtService;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.auth.security.JwtTokenType;
import com.project.NexoraBackend.nexora.auth.service.impl.AuthServiceImpl;
import com.project.NexoraBackend.nexora.auth.service.RefreshTokenService;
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
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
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
	void register_createsUserAndReturnsTokens() {
		RegisterRequest request = new RegisterRequest(
				"Owner@Example.com",
				"Password1",
				"Nexora Shop",
				"Chris Nelson"
		);

		User savedUser = new User("owner@example.com", "encoded", "Chris Nelson", "Nexora Shop");
		UUID refreshTokenId = UUID.randomUUID();

		when(userRepository.existsByEmail("owner@example.com")).thenReturn(false);
		when(passwordEncoder.encode("Password1")).thenReturn("encoded");
		when(userRepository.save(any(User.class))).thenReturn(savedUser);
		when(jwtService.generateAccessToken(any(), anyString(), any())).thenReturn("access");
		when(jwtService.generateRefreshToken(any(), anyString(), any(UUID.class))).thenReturn("refresh");
		when(userMapper.toResponse(savedUser)).thenReturn(
				new UserResponse(savedUser.getId(), savedUser.getEmail(), "Chris Nelson", "Nexora Shop", Instant.now())
		);

		var response = authService.register(request);

		assertEquals("access", response.accessToken());
		assertEquals("refresh", response.refreshToken());
		assertNotNull(response.user());
		verify(refreshTokenService).issue(eq(savedUser), any(UUID.class));
	}

	@Test
	void register_throwsWhenEmailExists() {
		RegisterRequest request = new RegisterRequest(
				"owner@example.com",
				"Password1",
				"Nexora Shop",
				"Chris Nelson"
		);

		when(userRepository.existsByEmail("owner@example.com")).thenReturn(true);

		assertThrows(EmailAlreadyExistsException.class, () -> authService.register(request));
		verify(userRepository, never()).save(any());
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

}
