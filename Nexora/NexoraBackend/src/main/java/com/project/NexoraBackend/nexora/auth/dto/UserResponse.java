package com.project.NexoraBackend.nexora.auth.dto;

import java.time.Instant;
import java.util.UUID;

public record UserResponse(
		UUID id,
		String email,
		String ownerName,
		String businessName,
		Instant createdAt
)

{ }
