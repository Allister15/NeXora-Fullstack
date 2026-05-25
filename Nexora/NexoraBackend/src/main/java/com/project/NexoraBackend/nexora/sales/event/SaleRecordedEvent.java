package com.project.NexoraBackend.nexora.sales.event;

import com.project.NexoraBackend.nexora.inventory.entity.Product;

public record SaleRecordedEvent(Product product, int quantity) {
}
