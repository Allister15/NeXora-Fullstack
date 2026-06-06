package com.project.NexoraBackend.nexora.campers.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class BatchDto {

	private BatchDto() {}

	public record CreateBatchRequest(
			@NotBlank(message = "Batch name is required")
			@Size(max = 120, message = "Batch name must be 120 characters or fewer")
			String name
	) {}

	public record BatchResponse(
			UUID id,
			String name,
			Instant createdAt,
			int camperCount
	) {}

}
