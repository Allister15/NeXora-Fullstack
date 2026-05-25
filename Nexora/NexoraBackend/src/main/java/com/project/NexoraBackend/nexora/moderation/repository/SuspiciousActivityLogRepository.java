package com.project.NexoraBackend.nexora.moderation.repository;

import com.project.NexoraBackend.nexora.moderation.entity.SuspiciousActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SuspiciousActivityLogRepository extends JpaRepository<SuspiciousActivityLog, UUID> {

	List<SuspiciousActivityLog> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

}
