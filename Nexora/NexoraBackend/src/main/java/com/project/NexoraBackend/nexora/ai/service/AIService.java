package com.project.NexoraBackend.nexora.ai.service;

import com.project.NexoraBackend.nexora.ai.dto.ChatMessageResponse;
import com.project.NexoraBackend.nexora.ai.dto.ChatReplyResponse;
import com.project.NexoraBackend.nexora.ai.dto.ChatRequest;

import java.util.List;
import java.util.UUID;

public interface AIService {

	List<ChatMessageResponse> getHistory(UUID sessionId);

	ChatReplyResponse chat(ChatRequest request);

}
