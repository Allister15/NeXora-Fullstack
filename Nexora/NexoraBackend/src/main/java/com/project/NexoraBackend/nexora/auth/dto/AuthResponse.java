package com.project.NexoraBackend.nexora.auth.dto;

public record AuthResponse(
		String accessToken,
		String refreshToken,
		UserResponse user
) { }
