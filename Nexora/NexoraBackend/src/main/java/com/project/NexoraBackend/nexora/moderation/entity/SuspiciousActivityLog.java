package com.project.NexoraBackend.nexora.moderation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "suspicious_activity_logs", indexes = {
		@Index(name = "idx_suspicious_activity_user_id", columnList = "user_id")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SuspiciousActivityLog {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@Column(name = "user_id", nullable = false)
	private UUID userId;

	@Column(nullable = false)
	private String reason;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Severity severity;

	@Column(name = "created_at", nullable = false, updatable = false)
	private LocalDateTime createdAt;

	public SuspiciousActivityLog(UUID userId, String reason, Severity severity) {
		this.userId = userId;
		this.reason = reason;
		this.severity = severity;
		this.createdAt = LocalDateTime.now();
	}

}
