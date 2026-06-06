package com.project.NexoraBackend.nexora.campers.dto;

import com.project.NexoraBackend.nexora.campers.entity.Award;
import com.project.NexoraBackend.nexora.campers.entity.SkillLevel;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Set;
import java.util.UUID;

public final class CamperDto {

	private CamperDto() {}

	public record CreateCamperRequest(
			@NotBlank(message = "Name is required")
			@Size(max = 120)
			String name,

			@Min(value = 4, message = "Age must be at least 4")
			@Max(value = 99, message = "Age must be 99 or under")
			int age,

			@NotNull(message = "Skill level is required")
			SkillLevel skillLevel,

			@NotBlank(message = "Sando size is required")
			@Size(max = 16)
			String sandoSize,

			@NotBlank(message = "Sando color is required")
			@Size(max = 32)
			String sandoColor,

			// Base64 data URLs for downscaled JPEG thumbnails are typically
			// 30–80 KB. Cap a generous 1 MB so an unexpectedly large payload
			// can't be used to abuse the column.
			// 2 MB max — matches the frontend's MAX_PICTURE_BYTES (post-downscale).
			// The Postgres column is TEXT so the storage layer doesn't constrain this.
			@Size(max = 2_097_152)
			String pictureUrl
	) {}

	public record UpdateCamperRequest(
			@NotBlank @Size(max = 120) String name,
			@Min(4) @Max(99) int age,
			@NotNull SkillLevel skillLevel,
			@NotBlank @Size(max = 16) String sandoSize,
			@NotBlank @Size(max = 32) String sandoColor,
			@Size(max = 2_097_152) String pictureUrl
	) {}

	/**
	 * Toggles one award on or off on the camper. Awards are a SET — a camper can
	 * hold any combination of MIP / MDP / MVP at the same time.
	 */
	public record ToggleAwardRequest(
			@NotNull(message = "Award is required") Award award
	) {}

	public record CamperResponse(
			UUID id,
			UUID batchId,
			String name,
			int age,
			SkillLevel skillLevel,
			String sandoSize,
			String sandoColor,
			String pictureUrl,
			Set<Award> awards
	) {}

}
