package com.project.NexoraBackend.nexora.admin.service.impl;

import com.project.NexoraBackend.nexora.admin.dto.SuspiciousActivityLogResponse;
import com.project.NexoraBackend.nexora.admin.exception.UnauthorizedAdminAccessException;
import com.project.NexoraBackend.nexora.admin.service.AdminModerationService;
import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.moderation.dto.SuspicionResult;
import com.project.NexoraBackend.nexora.moderation.entity.SuspiciousActivityLog;
import com.project.NexoraBackend.nexora.moderation.repository.SuspiciousActivityLogRepository;
import com.project.NexoraBackend.nexora.moderation.service.SuspiciousActivityService;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

// Admin-facing moderation: triggers a fraud/abuse scan and reads the saved logs.
// The detection rules themselves live in SuspiciousActivityService.
@Service
@RequiredArgsConstructor
public class AdminModerationServiceImpl implements AdminModerationService {

	private final SecurityContextHelper securityContextHelper;
	private final UserRepository userRepository;
	private final SuspiciousActivityService suspiciousActivityService;
	private final SuspiciousActivityLogRepository suspiciousActivityLogRepository;

	// Run all suspicious-activity checks on the target user and return any flags.
	@Override
	@Transactional
	public List<SuspicionResult> scanUser(UUID userId) {
		requireAdmin();
		ensureUserExists(userId);
		return suspiciousActivityService.analyze(userId);
	}

	@Override
	@Transactional(readOnly = true)
	public List<SuspiciousActivityLogResponse> getActivityLogs(UUID userId) {
		requireAdmin();
		ensureUserExists(userId);
		return suspiciousActivityLogRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
				.map(this::toResponse)
				.toList();
	}

	private void requireAdmin() {
		if (securityContextHelper.getCurrentRole() != Role.ADMIN) {
			throw new UnauthorizedAdminAccessException();
		}
	}

	private void ensureUserExists(UUID userId) {
		if (!userRepository.existsById(userId)) {
			throw new ResourceNotFoundException("User", userId.toString());
		}
	}

	private SuspiciousActivityLogResponse toResponse(SuspiciousActivityLog log) {
		return new SuspiciousActivityLogResponse(
				log.getId(),
				log.getUserId(),
				log.getReason(),
				log.getSeverity(),
				log.getCreatedAt()
		);
	}

}
