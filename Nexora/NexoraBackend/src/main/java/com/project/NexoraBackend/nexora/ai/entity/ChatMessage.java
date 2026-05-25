package com.project.NexoraBackend.nexora.ai.entity;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.shared.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "chat_messages", indexes = {
		@Index(name = "idx_chat_messages_user_id", columnList = "user_id")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ChatMessage extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "session_id")
	private ChatSession session;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ChatSender sender;

	@Column(nullable = false, length = 8000)
	private String message;

	@Column(nullable = false)
	private Instant timestamp;

	public ChatMessage(User user, ChatSession session, ChatSender sender, String message, Instant timestamp) {
		this.user = user;
		this.session = session;
		this.sender = sender;
		this.message = message;
		this.timestamp = timestamp;
	}

}
