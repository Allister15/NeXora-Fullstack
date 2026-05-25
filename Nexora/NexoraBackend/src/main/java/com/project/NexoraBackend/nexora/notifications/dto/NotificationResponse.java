package com.project.NexoraBackend.nexora.notifications.dto;

import com.project.NexoraBackend.nexora.notifications.entity.NotificationType;

import java.time.Instant;
import java.util.UUID;

public record NotificationResponse(
		UUID id,
		NotificationType type,
		String title,
		String message,
		boolean read,
		Instant createdAt
) {
}
