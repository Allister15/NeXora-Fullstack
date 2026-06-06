package com.project.NexoraBackend.nexora.campers.service;

import com.project.NexoraBackend.nexora.campers.dto.BatchDto.BatchResponse;
import com.project.NexoraBackend.nexora.campers.dto.BatchDto.CreateBatchRequest;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.CamperResponse;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.CreateCamperRequest;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.ToggleAwardRequest;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.UpdateCamperRequest;

import java.util.List;
import java.util.UUID;

public interface CamperService {

	List<BatchResponse> listBatches();

	BatchResponse createBatch(CreateBatchRequest request);

	void deleteBatch(UUID batchId);

	List<CamperResponse> listCampers(UUID batchId);

	CamperResponse createCamper(UUID batchId, CreateCamperRequest request);

	CamperResponse updateCamper(UUID batchId, UUID camperId, UpdateCamperRequest request);

	CamperResponse toggleAward(UUID batchId, UUID camperId, ToggleAwardRequest request);

	void deleteCamper(UUID batchId, UUID camperId);

}
