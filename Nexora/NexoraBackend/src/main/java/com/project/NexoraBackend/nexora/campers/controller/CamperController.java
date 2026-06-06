package com.project.NexoraBackend.nexora.campers.controller;

import com.project.NexoraBackend.nexora.campers.dto.BatchDto.BatchResponse;
import com.project.NexoraBackend.nexora.campers.dto.BatchDto.CreateBatchRequest;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.CamperResponse;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.CreateCamperRequest;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.ToggleAwardRequest;
import com.project.NexoraBackend.nexora.campers.dto.CamperDto.UpdateCamperRequest;
import com.project.NexoraBackend.nexora.campers.service.CamperService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * Public surface for the Campers feature. The service layer enforces the Core
 * Hoops tenant gate on every call, so even if a client guesses these URLs they
 * cannot read or write data outside of an authorised tenant.
 */
@RestController
@RequestMapping("/api/v1/campers")
@RequiredArgsConstructor
public class CamperController {

	private final CamperService camperService;

	// ---- Batches ------------------------------------------------------------

	@GetMapping("/batches")
	public ApiResponse<List<BatchResponse>> listBatches() {
		return ApiResponse.ok(camperService.listBatches());
	}

	@PostMapping("/batches")
	@ResponseStatus(HttpStatus.CREATED)
	public ApiResponse<BatchResponse> createBatch(@Valid @RequestBody CreateBatchRequest request) {
		return ApiResponse.ok(camperService.createBatch(request));
	}

	@DeleteMapping("/batches/{batchId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteBatch(@PathVariable UUID batchId) {
		camperService.deleteBatch(batchId);
	}

	// ---- Campers ------------------------------------------------------------

	@GetMapping("/batches/{batchId}/campers")
	public ApiResponse<List<CamperResponse>> listCampers(@PathVariable UUID batchId) {
		return ApiResponse.ok(camperService.listCampers(batchId));
	}

	@PostMapping("/batches/{batchId}/campers")
	@ResponseStatus(HttpStatus.CREATED)
	public ApiResponse<CamperResponse> createCamper(
			@PathVariable UUID batchId,
			@Valid @RequestBody CreateCamperRequest request
	) {
		return ApiResponse.ok(camperService.createCamper(batchId, request));
	}

	@PutMapping("/batches/{batchId}/campers/{camperId}")
	public ApiResponse<CamperResponse> updateCamper(
			@PathVariable UUID batchId,
			@PathVariable UUID camperId,
			@Valid @RequestBody UpdateCamperRequest request
	) {
		return ApiResponse.ok(camperService.updateCamper(batchId, camperId, request));
	}

	@PatchMapping("/batches/{batchId}/campers/{camperId}/award")
	public ApiResponse<CamperResponse> toggleAward(
			@PathVariable UUID batchId,
			@PathVariable UUID camperId,
			@Valid @RequestBody ToggleAwardRequest request
	) {
		return ApiResponse.ok(camperService.toggleAward(batchId, camperId, request));
	}

	@DeleteMapping("/batches/{batchId}/campers/{camperId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteCamper(
			@PathVariable UUID batchId,
			@PathVariable UUID camperId
	) {
		camperService.deleteCamper(batchId, camperId);
	}

}
