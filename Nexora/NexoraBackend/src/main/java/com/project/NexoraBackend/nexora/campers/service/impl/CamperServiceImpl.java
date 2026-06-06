package com.project.NexoraBackend.nexora.campers.service.impl;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.campers.dto.BatchDto.BatchResponse;
import com.project.NexoraBackend.nexora.campers.dto.BatchDto.CreateBatchRequest;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.CamperResponse;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.CreateCamperRequest;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.ToggleAwardRequest;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.UpdateCamperRequest;
import com.project.NexoraBackend.nexora.campers.entity.Batch;
import com.project.NexoraBackend.nexora.campers.entity.Camper;
import com.project.NexoraBackend.nexora.campers.gate.CoreHoopsGate;
import com.project.NexoraBackend.nexora.campers.repository.BatchRepository;
import com.project.NexoraBackend.nexora.campers.repository.CamperRepository;
import com.project.NexoraBackend.nexora.campers.service.CamperService;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Owns all Batch + Camper CRUD. Every entry point starts with the same two-step
 * guard: resolve the current user, then run {@link CoreHoopsGate} so non–Core
 * Hoops tenants get a clean 4xx without touching repositories.
 *
 * <p>Tenant isolation is enforced by always selecting batches via
 * {@code findByIdAndUser_Id} — a Core Hoops user from tenant A cannot mutate a
 * batch belonging to tenant B, even if they guess the id.
 */
@Service
@RequiredArgsConstructor
public class CamperServiceImpl implements CamperService {

	private final BatchRepository batchRepository;
	private final CamperRepository camperRepository;
	private final UserRepository userRepository;
	private final SecurityContextHelper securityContextHelper;
	private final CoreHoopsGate coreHoopsGate;

	@Override
	@Transactional(readOnly = true)
	public List<BatchResponse> listBatches() {
		User user = currentUserOrReject();
		return batchRepository.findAllByUser_IdOrderByCreatedAtDesc(user.getId()).stream()
				.map(batch -> toBatchResponse(batch,
						camperRepository.findAllByBatch_IdOrderByCreatedAtAsc(batch.getId()).size()))
				.toList();
	}

	@Override
	@Transactional
	public BatchResponse createBatch(CreateBatchRequest request) {
		User user = currentUserOrReject();
		Batch saved = batchRepository.save(new Batch(user, request.name().trim()));
		return toBatchResponse(saved, 0);
	}

	@Override
	@Transactional
	public void deleteBatch(UUID batchId) {
		User user = currentUserOrReject();
		Batch batch = ownedBatchOrThrow(batchId, user.getId());
		// Campers are deleted explicitly to avoid relying on cascade config.
		camperRepository.deleteAll(camperRepository.findAllByBatch_IdOrderByCreatedAtAsc(batch.getId()));
		batchRepository.delete(batch);
	}

	@Override
	@Transactional(readOnly = true)
	public List<CamperResponse> listCampers(UUID batchId) {
		User user = currentUserOrReject();
		ownedBatchOrThrow(batchId, user.getId());
		return camperRepository.findAllByBatch_IdOrderByCreatedAtAsc(batchId).stream()
				.map(this::toCamperResponse)
				.toList();
	}

	@Override
	@Transactional
	public CamperResponse createCamper(UUID batchId, CreateCamperRequest request) {
		User user = currentUserOrReject();
		Batch batch = ownedBatchOrThrow(batchId, user.getId());
		Camper saved = camperRepository.save(new Camper(
				batch,
				request.name().trim(),
				request.age(),
				request.skillLevel(),
				request.sandoSize().trim(),
				request.sandoColor().trim(),
				request.pictureUrl()
		));
		return toCamperResponse(saved);
	}

	@Override
	@Transactional
	public CamperResponse updateCamper(UUID batchId, UUID camperId, UpdateCamperRequest request) {
		User user = currentUserOrReject();
		ownedBatchOrThrow(batchId, user.getId());
		Camper camper = camperRepository.findByIdAndBatch_Id(camperId, batchId)
				.orElseThrow(() -> new ResourceNotFoundException("Camper", camperId.toString()));
		camper.updateProfile(
				request.name().trim(),
				request.age(),
				request.skillLevel(),
				request.sandoSize().trim(),
				request.sandoColor().trim(),
				request.pictureUrl()
		);
		return toCamperResponse(camperRepository.save(camper));
	}

	@Override
	@Transactional
	public CamperResponse toggleAward(UUID batchId, UUID camperId, ToggleAwardRequest request) {
		User user = currentUserOrReject();
		ownedBatchOrThrow(batchId, user.getId());
		Camper camper = camperRepository.findByIdAndBatch_Id(camperId, batchId)
				.orElseThrow(() -> new ResourceNotFoundException("Camper", camperId.toString()));
		camper.toggleAward(request.award());
		return toCamperResponse(camperRepository.save(camper));
	}

	@Override
	@Transactional
	public void deleteCamper(UUID batchId, UUID camperId) {
		User user = currentUserOrReject();
		ownedBatchOrThrow(batchId, user.getId());
		Camper camper = camperRepository.findByIdAndBatch_Id(camperId, batchId)
				.orElseThrow(() -> new ResourceNotFoundException("Camper", camperId.toString()));
		camperRepository.delete(camper);
	}

	// -- helpers --------------------------------------------------------------

	private User currentUserOrReject() {
		UUID userId = securityContextHelper.getCurrentUserId();
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", userId.toString()));
		coreHoopsGate.assertAccess(user);
		return user;
	}

	private Batch ownedBatchOrThrow(UUID batchId, UUID userId) {
		return batchRepository.findByIdAndUser_Id(batchId, userId)
				.orElseThrow(() -> new ResourceNotFoundException("Batch", batchId.toString()));
	}

	private BatchResponse toBatchResponse(Batch batch, int camperCount) {
		return new BatchResponse(batch.getId(), batch.getName(), batch.getCreatedAt(), camperCount);
	}

	private CamperResponse toCamperResponse(Camper c) {
		return new CamperResponse(
				c.getId(),
				c.getBatch().getId(),
				c.getName(),
				c.getAge(),
				c.getSkillLevel(),
				c.getSandoSize(),
				c.getSandoColor(),
				c.getPictureUrl(),
				// Defensive copy so consumers can't mutate the persistence set.
				c.getAwards() == null ? java.util.Set.of() : java.util.Set.copyOf(c.getAwards())
		);
	}

}
