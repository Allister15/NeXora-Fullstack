package com.project.NexoraBackend.nexora.ai.mapper;

import com.project.NexoraBackend.nexora.ai.dto.ChatMessageResponse;
import com.project.NexoraBackend.nexora.ai.entity.ChatMessage;
import org.springframework.stereotype.Component;

@Component
public class ChatMessageMapper {

	public ChatMessageResponse toResponse(ChatMessage message) {
		return new ChatMessageResponse(
				message.getId(),
				message.getSession() != null ? message.getSession().getId() : null,
				message.getSender(),
				message.getMessage(),
				message.getTimestamp()
		);
	}

}
