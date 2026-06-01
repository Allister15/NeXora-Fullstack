package com.project.NexoraBackend.nexora.ai.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.ai.dto.ChatMessageResponse;
import com.project.NexoraBackend.nexora.ai.dto.ChatReplyResponse;
import com.project.NexoraBackend.nexora.ai.dto.ChatRequest;
import com.project.NexoraBackend.nexora.ai.service.AIService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// Endpoints for the "Nova" AI assistant: send a prompt and fetch chat history.
@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class AIController {

	private final AIService aiService;

	// Send a user prompt and get the assistant's reply (and the session id).
	@PostMapping("/chat")
	public ApiResponse<ChatReplyResponse> chat(@Valid @RequestBody ChatRequest request) {
		return ApiResponse.ok("Chat response generated", aiService.chat(request));
	}

	// Return prior messages, for a specific session or the user's latest one.
	@GetMapping("/history")
	public ApiResponse<List<ChatMessageResponse>> history(@RequestParam(required = false) UUID sessionId) {
		return ApiResponse.ok(aiService.getHistory(sessionId));
	}

}
