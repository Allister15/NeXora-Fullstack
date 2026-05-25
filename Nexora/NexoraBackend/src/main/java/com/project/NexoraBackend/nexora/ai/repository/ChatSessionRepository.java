package com.project.NexoraBackend.nexora.ai.repository;

import com.project.NexoraBackend.nexora.ai.entity.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ChatSessionRepository extends JpaRepository<ChatSession, UUID> {

	List<ChatSession> findAllByUser_IdOrderByCreatedAtDesc(UUID userId);

	java.util.Optional<ChatSession> findFirstByUser_IdOrderByCreatedAtDesc(UUID userId);

	java.util.Optional<ChatSession> findByIdAndUser_Id(UUID id, UUID userId);

}
