package com.project.NexoraBackend.nexora.admin.service;

import com.project.NexoraBackend.nexora.admin.dto.SuspiciousActivityLogResponse;
import com.project.NexoraBackend.nexora.admin.exception.UnauthorizedAdminAccessException;
import com.project.NexoraBackend.nexora.admin.service.impl.AdminModerationServiceImpl;
import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.moderation.dto.SuspicionResult;
import com.project.NexoraBackend.nexora.moderation.entity.Severity;
import com.project.NexoraBackend.nexora.moderation.entity.SuspiciousActivityLog;
import com.project.NexoraBackend.nexora.moderation.repository.SuspiciousActivityLogRepository;
import com.project.NexoraBackend.nexora.moderation.service.SuspiciousActivityService;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminModerationServiceTest {

	@Mock private SecurityContextHelper securityContextHelper;
	@Mock private UserRepository userRepository;
	@Mock private SuspiciousActivityService suspiciousActivityService;
	@Mock private SuspiciousActivityLogRepository suspiciousActivityLogRepository;
	@InjectMocks private AdminModerationServiceImpl adminModerationService;

	private final UUID userId = UUID.randomUUID();

	@Test
	void scanUser_delegatesToDetectionEngine() {
		when(securityContextHelper.getCurrentRole()).thenReturn(Role.ADMIN);
		when(userRepository.existsById(userId)).thenReturn(true);
		List<SuspicionResult> flags = List.of(SuspicionResult.flag(Severity.HIGH, "spam"));
		when(suspiciousActivityService.analyze(userId)).thenReturn(flags);

		List<SuspicionResult> result = adminModerationService.scanUser(userId);

		assertEquals(1, result.size());
		verify(suspiciousActivityService).analyze(userId);
	}

	@Test
	void getActivityLogs_mapsStoredLogs() {
		when(securityContextHelper.getCurrentRole()).thenReturn(Role.ADMIN);
		when(userRepository.existsById(userId)).thenReturn(true);
		when(suspiciousActivityLogRepository.findAllByUserIdOrderByCreatedAtDesc(userId))
				.thenReturn(List.of(new SuspiciousActivityLog(userId, "Duplicate transactions", Severity.MEDIUM)));

		List<SuspiciousActivityLogResponse> logs = adminModerationService.getActivityLogs(userId);

		assertEquals(1, logs.size());
		assertEquals(Severity.MEDIUM, logs.get(0).severity());
		assertEquals("Duplicate transactions", logs.get(0).reason());
	}

	@Test
	void scanUser_deniedForNonAdmin() {
		when(securityContextHelper.getCurrentRole()).thenReturn(Role.USER);

		assertThrows(UnauthorizedAdminAccessException.class, () -> adminModerationService.scanUser(userId));
		verify(suspiciousActivityService, never()).analyze(any());
	}

	@Test
	void scanUser_throwsWhenUserMissing() {
		when(securityContextHelper.getCurrentRole()).thenReturn(Role.ADMIN);
		when(userRepository.existsById(userId)).thenReturn(false);

		assertThrows(ResourceNotFoundException.class, () -> adminModerationService.scanUser(userId));
		verify(suspiciousActivityService, never()).analyze(any());
	}

}
