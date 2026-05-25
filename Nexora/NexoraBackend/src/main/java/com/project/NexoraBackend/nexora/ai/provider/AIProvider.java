package com.project.NexoraBackend.nexora.ai.provider;

import java.util.List;

public interface AIProvider {

	ChatResponse ask(ChatRequest request);

	record ChatRequest(List<ChatMessagePayload> messages) {
	}

	record ChatMessagePayload(String role, String content) {
	}

	record ChatResponse(String message) {
	}

}
