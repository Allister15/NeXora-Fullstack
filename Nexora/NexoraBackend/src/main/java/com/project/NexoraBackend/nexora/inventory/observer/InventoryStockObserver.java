package com.project.NexoraBackend.nexora.inventory.observer;

import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.event.LowStockDetectedEvent;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.event.SaleRecordedEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

// Observer (via Spring events): reacts to a sale without the sales code knowing
// about inventory. Decrements stock and, if it drops too low, raises a follow-up
// low-stock event that the notifications module listens for.
@Component
@RequiredArgsConstructor
public class InventoryStockObserver {

	private final ProductRepository productRepository;
	private final ApplicationEventPublisher eventPublisher;

	// Runs whenever a sale is recorded: reduce stock, then signal low stock if needed.
	@EventListener
	public void onSaleRecorded(SaleRecordedEvent event) {
		Product product = event.product();
		product.reduceStock(event.quantity());
		productRepository.save(product);

		if (product.isLowStock()) {
			eventPublisher.publishEvent(new LowStockDetectedEvent(
					product.getUser().getId(),
					product.getId(),
					product.getName(),
					product.getQuantity(),
					product.getMinimumThreshold()
			));
		}
	}

}
