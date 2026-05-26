package com.project.NexoraBackend.nexora.auth.repository;

import com.project.NexoraBackend.nexora.auth.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, UUID> {

	Optional<PasswordResetToken> findByTokenHashAndUsedFalse(String tokenHash);

	List<PasswordResetToken> findAllByUser_IdAndUsedFalse(UUID userId);

}
