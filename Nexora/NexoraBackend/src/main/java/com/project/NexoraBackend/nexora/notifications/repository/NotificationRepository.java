package com.project.NexoraBackend.nexora.notifications.repository;

import com.project.NexoraBackend.nexora.notifications.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {

	List<Notification> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

	Optional<Notification> findByIdAndUserId(UUID id, UUID userId);

}
