package com.project.NexoraBackend.nexora.campers.repository;

import com.project.NexoraBackend.nexora.campers.entity.Batch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BatchRepository extends JpaRepository<Batch, UUID> {

	List<Batch> findAllByUser_IdOrderByCreatedAtDesc(UUID userId);

	Optional<Batch> findByIdAndUser_Id(UUID id, UUID userId);

}
