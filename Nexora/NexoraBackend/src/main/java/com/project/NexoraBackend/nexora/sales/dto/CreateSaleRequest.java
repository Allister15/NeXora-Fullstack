package com.project.NexoraBackend.nexora.sales.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record CreateSaleRequest(
		@NotNull(message = "Transaction date is required")
		LocalDate transactionDate,

		@NotNull(message = "Product id is required")
		UUID productId,

		@Min(value = 1, message = "Quantity must be at least 1")
		int quantity,

		@NotNull(message = "Selling price is required")
		@DecimalMin(value = "0.0001", message = "Selling price must be greater than zero")
		BigDecimal sellingPrice
) {
}
