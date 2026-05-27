package com.project.NexoraBackend.nexora.ai.service;

import com.project.NexoraBackend.nexora.ai.dto.ChatMessageResponse;
import com.project.NexoraBackend.nexora.ai.entity.ChatSender;
import com.project.NexoraBackend.nexora.ai.dto.ChatRequest;
import com.project.NexoraBackend.nexora.ai.entity.ChatSession;
import com.project.NexoraBackend.nexora.ai.mapper.ChatMessageMapper;
import com.project.NexoraBackend.nexora.ai.provider.AIProvider;
import com.project.NexoraBackend.nexora.ai.repository.ChatMessageRepository;
import com.project.NexoraBackend.nexora.ai.repository.ChatSessionRepository;
import com.project.NexoraBackend.nexora.ai.service.impl.AIServiceImpl;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AIServiceTest {

	@Mock private AIProvider aiProvider;
	@Mock private AIIdentityService aiIdentityService;
	@Mock private BusinessContextService businessContextService;
	@Mock private ChatSessionRepository chatSessionRepository;
	@Mock private ChatMessageRepository chatMessageRepository;
	@Mock private UserRepository userRepository;
	@Mock private ChatMessageMapper chatMessageMapper;
	@Mock private SecurityContextHelper securityContextHelper;
	@InjectMocks private AIServiceImpl aiService;

	@Test
	void chat_returnsAssistantReply() {
		UUID userId = UUID.randomUUID();
		User user = new User("a@b.com", "h", "O", "B");
		ChatSession session = new ChatSession(user);

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));
		when(chatSessionRepository.findFirstByUser_IdOrderByCreatedAtDesc(userId)).thenReturn(Optional.of(session));
		when(chatMessageRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
		when(chatMessageRepository.findAllBySession_IdOrderByTimestampAsc(any())).thenReturn(List.of());
		when(aiProvider.ask(any())).thenReturn(new AIProvider.ChatResponse("Try reviewing expenses."));
		when(chatMessageMapper.toResponse(any())).thenReturn(
				new ChatMessageResponse(UUID.randomUUID(), session.getId(),
						ChatSender.ASSISTANT, "Try reviewing expenses.", java.time.Instant.now())
		);

		var reply = aiService.chat(new ChatRequest("How is my cash flow?", null));

		assertEquals("Try reviewing expenses.", reply.assistantMessage().message());
	}

	@Test
	void chat_prependsNovaSystemPromptToEveryProviderRequest() {
		UUID userId = UUID.randomUUID();
		User user = new User("a@b.com", "h", "O", "B");
		ChatSession session = new ChatSession(user);
		String systemPrompt = "You are Nova, Nexora's official AI Business Intelligence Companion.";

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));
		when(chatSessionRepository.findFirstByUser_IdOrderByCreatedAtDesc(userId)).thenReturn(Optional.of(session));
		when(chatMessageRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
		when(chatMessageRepository.findAllBySession_IdOrderByTimestampAsc(any())).thenReturn(List.of());
		when(aiIdentityService.buildSystemPrompt()).thenReturn(systemPrompt);
		when(aiProvider.ask(any())).thenReturn(new AIProvider.ChatResponse("ok"));
		when(chatMessageMapper.toResponse(any())).thenReturn(
				new ChatMessageResponse(UUID.randomUUID(), session.getId(),
						ChatSender.ASSISTANT, "ok", java.time.Instant.now())
		);

		aiService.chat(new ChatRequest("How do I compute profit margin?", null));

		ArgumentCaptor<AIProvider.ChatRequest> captor = ArgumentCaptor.forClass(AIProvider.ChatRequest.class);
		verify(aiProvider).ask(captor.capture());

		var firstMessage = captor.getValue().messages().getFirst();
		assertEquals("system", firstMessage.role());
		assertTrue(firstMessage.content().contains("Nova"));
		assertEquals(systemPrompt, firstMessage.content());
	}

}
