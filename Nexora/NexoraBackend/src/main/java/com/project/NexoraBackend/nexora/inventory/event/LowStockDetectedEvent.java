package com.project.NexoraBackend.nexora.inventory.event;

import java.util.UUID;

public record LowStockDetectedEvent(
		UUID userId,
		UUID productId,
		String productName,
		int quantity,
		int minimumThreshold
) {
}
