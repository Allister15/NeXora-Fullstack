package com.project.NexoraBackend.nexora.ai.service.impl;

import com.project.NexoraBackend.nexora.ai.dto.ChatMessageResponse;
import com.project.NexoraBackend.nexora.ai.dto.ChatReplyResponse;
import com.project.NexoraBackend.nexora.ai.dto.ChatRequest;
import com.project.NexoraBackend.nexora.ai.entity.ChatMessage;
import com.project.NexoraBackend.nexora.ai.entity.ChatSender;
import com.project.NexoraBackend.nexora.ai.entity.ChatSession;
import com.project.NexoraBackend.nexora.ai.mapper.ChatMessageMapper;
import com.project.NexoraBackend.nexora.ai.provider.AIProvider;
import com.project.NexoraBackend.nexora.ai.provider.AIProvider.ChatMessagePayload;
import com.project.NexoraBackend.nexora.ai.repository.ChatMessageRepository;
import com.project.NexoraBackend.nexora.ai.repository.ChatSessionRepository;
import com.project.NexoraBackend.nexora.ai.service.AIIdentityService;
import com.project.NexoraBackend.nexora.ai.service.AIService;
import com.project.NexoraBackend.nexora.ai.service.BusinessContextService;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AIServiceImpl implements AIService {

	private final AIProvider aiProvider;
	private final AIIdentityService aiIdentityService;
	private final BusinessContextService businessContextService;
	private final ChatSessionRepository chatSessionRepository;
	private final ChatMessageRepository chatMessageRepository;
	private final UserRepository userRepository;
	private final ChatMessageMapper chatMessageMapper;
	private final SecurityContextHelper securityContextHelper;

	@Override
	@Transactional(readOnly = true)
	public List<ChatMessageResponse> getHistory(UUID sessionId) {
		UUID userId = securityContextHelper.getCurrentUserId();
		if (sessionId != null) {
			resolveSession(sessionId, userId);
			return chatMessageRepository.findAllBySession_IdOrderByTimestampAsc(sessionId).stream()
					.map(chatMessageMapper::toResponse)
					.toList();
		}
		return chatMessageRepository.findAllByUser_IdOrderByTimestampAsc(userId).stream()
				.map(chatMessageMapper::toResponse)
				.toList();
	}

	@Override
	@Transactional
	public ChatReplyResponse chat(ChatRequest request) {
		UUID userId = securityContextHelper.getCurrentUserId();
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", userId.toString()));

		ChatSession session = resolveOrCreateSession(user, request.sessionId(), userId);
		Instant now = Instant.now();

		ChatMessage userMessage = chatMessageRepository.save(
				new ChatMessage(user, session, ChatSender.USER, request.prompt().trim(), now)
		);

		List<ChatMessagePayload> payloads = buildProviderMessages(session.getId());
		String assistantText = aiProvider.ask(new AIProvider.ChatRequest(payloads)).message();

		ChatMessage assistantMessage = chatMessageRepository.save(
				new ChatMessage(user, session, ChatSender.ASSISTANT, assistantText, Instant.now())
		);

		return new ChatReplyResponse(
				session.getId(),
				chatMessageMapper.toResponse(userMessage),
				chatMessageMapper.toResponse(assistantMessage)
		);
	}

	private ChatSession resolveOrCreateSession(User user, UUID sessionId, UUID userId) {
		if (sessionId != null) {
			return resolveSession(sessionId, userId);
		}
		return chatSessionRepository.findFirstByUser_IdOrderByCreatedAtDesc(userId)
				.orElseGet(() -> chatSessionRepository.save(new ChatSession(user)));
	}

	private ChatSession resolveSession(UUID sessionId, UUID userId) {
		return chatSessionRepository.findByIdAndUser_Id(sessionId, userId)
				.orElseThrow(() -> new ResourceNotFoundException("ChatSession", sessionId.toString()));
	}

	private List<ChatMessagePayload> buildProviderMessages(UUID sessionId) {
		List<ChatMessagePayload> messages = new ArrayList<>();
		messages.add(new ChatMessagePayload("system", aiIdentityService.buildSystemPrompt()));
		String businessContext = businessContextService.buildBusinessContext();
		if (businessContext != null && !businessContext.isBlank()) {
			messages.add(new ChatMessagePayload("system", businessContext));
		}
		chatMessageRepository.findAllBySession_IdOrderByTimestampAsc(sessionId).stream()
				.map(msg -> new ChatMessagePayload(
						msg.getSender() == ChatSender.USER ? "user" : "assistant",
						msg.getMessage()
				))
				.forEach(messages::add);
		return messages;
	}

}
