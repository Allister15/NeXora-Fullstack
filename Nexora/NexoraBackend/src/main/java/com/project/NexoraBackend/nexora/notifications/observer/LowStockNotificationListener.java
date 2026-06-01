package com.project.NexoraBackend.nexora.notifications.observer;

import com.project.NexoraBackend.nexora.inventory.event.LowStockDetectedEvent;
import com.project.NexoraBackend.nexora.notifications.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
// Observer end of the chain: when inventory reports low stock, create a
// notification for the owner. Kept separate from inventory so each module stays
// focused (sales → inventory → notifications, all decoupled via events).
@RequiredArgsConstructor
public class LowStockNotificationListener {

	private final NotificationService notificationService;

	// Fires on a LowStockDetectedEvent and records a low-stock notification.
	@EventListener
	public void onLowStockDetected(LowStockDetectedEvent event) {
		notificationService.createLowStockNotification(
				event.userId(),
				event.productName(),
				event.quantity(),
				event.minimumThreshold()
		);
	}

}
