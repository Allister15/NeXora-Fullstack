package com.project.NexoraBackend.nexora.ai.dto;

import java.util.UUID;

public record ChatReplyResponse(UUID sessionId, ChatMessageResponse userMessage, ChatMessageResponse assistantMessage) {
}
