package com.project.NexoraBackend.nexora.auth.repository;

import com.project.NexoraBackend.nexora.auth.entity.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, UUID> {

	Optional<EmailVerificationToken> findTopByUser_IdAndUsedFalseOrderByCreatedAtDesc(UUID userId);

	List<EmailVerificationToken> findAllByUser_IdAndUsedFalse(UUID userId);

}
