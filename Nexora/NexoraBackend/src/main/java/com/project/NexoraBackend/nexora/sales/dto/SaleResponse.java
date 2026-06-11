package com.project.NexoraBackend.nexora.sales.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record SaleResponse(
		UUID id,
		LocalDate transactionDate,
		UUID productId,
		String productName,
		String productSku,
		int quantity,
		BigDecimal sellingPrice,
		BigDecimal revenue,
		BigDecimal taxAmount,
		BigDecimal taxRateApplied,
		BigDecimal profit,
		Instant createdAt
) {
}
