package com.project.NexoraBackend.nexora.campers.repository;

import com.project.NexoraBackend.nexora.campers.entity.Camper;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CamperRepository extends JpaRepository<Camper, UUID> {

	List<Camper> findAllByBatch_IdOrderByCreatedAtAsc(UUID batchId);

	Optional<Camper> findByIdAndBatch_Id(UUID id, UUID batchId);

}
