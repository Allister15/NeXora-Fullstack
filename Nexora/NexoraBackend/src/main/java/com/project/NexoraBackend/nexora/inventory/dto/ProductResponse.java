package com.project.NexoraBackend.nexora.inventory.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ProductResponse(
		UUID id,
		String name,
		String sku,
		BigDecimal costPrice,
		BigDecimal sellingPrice,
		int quantity,
		int minimumThreshold,
		String category,
		String description,
		boolean lowStock,
		BigDecimal inventoryValue,
		Instant createdAt,
		Instant updatedAt
) {
}
