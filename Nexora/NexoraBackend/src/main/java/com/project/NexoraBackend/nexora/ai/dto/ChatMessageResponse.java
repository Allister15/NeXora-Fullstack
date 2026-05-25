package com.project.NexoraBackend.nexora.ai.dto;

import com.project.NexoraBackend.nexora.ai.entity.ChatSender;

import java.time.Instant;
import java.util.UUID;

public record ChatMessageResponse(
		UUID id,
		UUID sessionId,
		ChatSender sender,
		String message,
		Instant timestamp
) {
}
