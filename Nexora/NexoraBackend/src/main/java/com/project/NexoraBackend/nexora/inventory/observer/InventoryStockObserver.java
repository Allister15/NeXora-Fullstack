package com.project.NexoraBackend.nexora.inventory.observer;

import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.event.LowStockDetectedEvent;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.event.SaleRecordedEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class InventoryStockObserver {

	private final ProductRepository productRepository;
	private final ApplicationEventPublisher eventPublisher;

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
