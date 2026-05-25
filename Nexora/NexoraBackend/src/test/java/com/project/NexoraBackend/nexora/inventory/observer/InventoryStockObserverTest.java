package com.project.NexoraBackend.nexora.inventory.observer;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.inventory.observer.InventoryStockObserver;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.event.LowStockDetectedEvent;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.event.SaleRecordedEvent;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class InventoryStockObserverTest {

	@Mock
	private ProductRepository productRepository;

	@Mock
	private ApplicationEventPublisher eventPublisher;

	@InjectMocks
	private InventoryStockObserver inventoryStockObserver;

	@Test
	void onSaleRecorded_reducesProductStock() {
		User user = new User("owner@example.com", "hash", "Owner", "Business");
		Product product = new Product(
				user,
				"Widget",
				"SKU-1",
				new BigDecimal("100"),
				new BigDecimal("150"),
				10,
				2,
				null,
				null
		);

		inventoryStockObserver.onSaleRecorded(new SaleRecordedEvent(product, 4));

		assertEquals(6, product.getQuantity());
		verify(productRepository).save(product);
		verify(eventPublisher, never()).publishEvent(any(LowStockDetectedEvent.class));
	}

	@Test
	void onSaleRecorded_publishesLowStockEvent_whenBelowThreshold() {
		User user = new User("owner@example.com", "hash", "Owner", "Business");
		Product product = new Product(
				user,
				"Widget",
				"SKU-1",
				new BigDecimal("100"),
				new BigDecimal("150"),
				5,
				3,
				null,
				null
		);

		inventoryStockObserver.onSaleRecorded(new SaleRecordedEvent(product, 4));

		assertEquals(1, product.getQuantity());
		verify(eventPublisher).publishEvent(any(LowStockDetectedEvent.class));
	}

}
