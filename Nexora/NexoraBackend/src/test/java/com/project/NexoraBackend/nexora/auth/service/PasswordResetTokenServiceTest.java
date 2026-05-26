package com.project.NexoraBackend.nexora.auth.service;

import com.project.NexoraBackend.nexora.auth.config.PasswordResetProperties;
import com.project.NexoraBackend.nexora.auth.entity.PasswordResetToken;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.exception.InvalidPasswordResetTokenException;
import com.project.NexoraBackend.nexora.auth.repository.PasswordResetTokenRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PasswordResetTokenServiceTest {

	@Mock
	private PasswordResetTokenRepository repository;

	private final PasswordResetProperties properties =
			new PasswordResetProperties(900_000L, "http://localhost:5173/reset-password");

	private PasswordResetTokenService service;

	@BeforeEach
	void setUp() {
		service = new PasswordResetTokenService(repository, properties);
	}

	@Test
	void issue_invalidatesPriorTokens_storesHash_andReturnsRawToken() {
		User user = new User("owner@example.com", "enc", "Owner", "Biz");
		PasswordResetToken prior = new PasswordResetToken("old-hash", user, Instant.now().plusSeconds(60));
		when(repository.findAllByUser_IdAndUsedFalse(any())).thenReturn(List.of(prior));
		when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

		String rawToken = service.issue(user);

		assertFalse(rawToken.isBlank());
		assertTrue(prior.isUsed(), "prior active tokens must be invalidated");

		ArgumentCaptor<PasswordResetToken> captor = ArgumentCaptor.forClass(PasswordResetToken.class);
		org.mockito.Mockito.verify(repository).save(captor.capture());
		PasswordResetToken saved = captor.getValue();
		assertNotEquals(rawToken, saved.getTokenHash(), "raw token must not be stored");
		assertTrue(saved.getExpiresAt().isAfter(Instant.now()));
	}

	@Test
	void consume_returnsUser_andMarksTokenUsed() {
		User user = new User("owner@example.com", "enc", "Owner", "Biz");
		PasswordResetToken token = new PasswordResetToken("hash", user, Instant.now().plusSeconds(60));
		when(repository.findByTokenHashAndUsedFalse(anyString())).thenReturn(Optional.of(token));

		User result = service.consume("raw-token");

		assertEquals(user, result);
		assertTrue(token.isUsed());
	}

	@Test
	void consume_throwsWhenTokenUnknownOrUsed() {
		when(repository.findByTokenHashAndUsedFalse(anyString())).thenReturn(Optional.empty());

		assertThrows(InvalidPasswordResetTokenException.class, () -> service.consume("missing"));
	}

	@Test
	void consume_throwsWhenTokenExpired() {
		User user = new User("owner@example.com", "enc", "Owner", "Biz");
		PasswordResetToken expired = new PasswordResetToken("hash", user, Instant.now().minusSeconds(1));
		when(repository.findByTokenHashAndUsedFalse(anyString())).thenReturn(Optional.of(expired));

		assertThrows(InvalidPasswordResetTokenException.class, () -> service.consume("expired"));
	}

}
