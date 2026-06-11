package com.project.NexoraBackend.nexora.tax.dto;

import com.project.NexoraBackend.nexora.tax.entity.EntityType;
import com.project.NexoraBackend.nexora.tax.entity.TaxRegime;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record UpdateTaxProfileRequest(
		@NotNull(message = "Entity type is required")
		EntityType entityType,

		@NotNull(message = "Tax regime is required")
		TaxRegime taxRegime,

		boolean vatRegistered,

		@NotNull(message = "Asset value is required")
		@PositiveOrZero(message = "Asset value cannot be negative")
		BigDecimal assetValue
) { }
