package com.project.NexoraBackend.nexora.auth.repository;

import com.project.NexoraBackend.nexora.auth.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {

	Optional<RefreshToken> findByIdAndRevokedFalse(UUID id);

	List<RefreshToken> findAllByUser_IdAndRevokedFalse(UUID userId);

}
