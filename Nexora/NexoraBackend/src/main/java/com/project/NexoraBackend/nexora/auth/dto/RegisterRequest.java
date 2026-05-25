package com.project.NexoraBackend.nexora.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
		@NotBlank(message = "Email is required")
		@Email(message = "Email must be valid")
		String email,

		@NotBlank(message = "Password is required")
		@Size(min = 8, message = "Password must be at least 8 characters")
		@Pattern(
				regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$",
				message = "Password must include uppercase, lowercase, and a number"
		)
		String password,

		@NotBlank(message = "Business name is required")
		@Size(max = 120, message = "Business name must be at most 120 characters")
		String businessName,

		@NotBlank(message = "Owner name is required")
		@Size(max = 120, message = "Owner name must be at most 120 characters")
		String ownerName
) { }
