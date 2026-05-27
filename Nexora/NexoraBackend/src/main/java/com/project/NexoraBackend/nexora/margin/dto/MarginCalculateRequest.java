package com.project.NexoraBackend.nexora.margin.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record MarginCalculateRequest(
		@NotNull
		@DecimalMin("0.0001")
		BigDecimal cost,

		@NotNull
		@DecimalMin("0.0")
		@DecimalMax("0.9999")
		BigDecimal margin
) {}
