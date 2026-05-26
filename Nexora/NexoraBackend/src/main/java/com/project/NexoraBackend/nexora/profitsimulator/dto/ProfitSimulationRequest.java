package com.project.NexoraBackend.nexora.profitsimulator.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/*
 * Inputs for a what-if profit simulation. Pure calculator input — not persisted,
 * not tied to inventory, sales, or the dashboard.
 */
public record ProfitSimulationRequest(
		@NotNull @DecimalMin("0.0")
		BigDecimal productCost,

		@NotNull @DecimalMin("0.0")
		BigDecimal sellingPrice,

		@Min(0)
		int unitsSold,

		@NotNull @DecimalMin("0.0")
		BigDecimal fixedExpenses
) {}
