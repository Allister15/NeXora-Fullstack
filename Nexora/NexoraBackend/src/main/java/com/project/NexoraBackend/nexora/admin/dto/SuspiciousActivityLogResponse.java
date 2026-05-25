package com.project.NexoraBackend.nexora.admin.dto;

import com.project.NexoraBackend.nexora.moderation.entity.Severity;

import java.time.LocalDateTime;
import java.util.UUID;

public record SuspiciousActivityLogResponse(
		UUID id,
		UUID userId,
		String reason,
		Severity severity,
		LocalDateTime createdAt
) { }
