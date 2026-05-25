package com.project.NexoraBackend.nexora.admin.dto;

import com.project.NexoraBackend.nexora.auth.entity.Role;

import java.time.Instant;
import java.util.UUID;

public record AdminUserResponse(
		UUID id,
		String email,
		String ownerName,
		String businessName,
		Role role,
		boolean suspended,
		boolean banned,
		boolean deleted,
		Instant createdAt
) { }
