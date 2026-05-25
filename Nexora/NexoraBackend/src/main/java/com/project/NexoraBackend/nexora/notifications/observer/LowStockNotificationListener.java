package com.project.NexoraBackend.nexora.notifications.observer;

import com.project.NexoraBackend.nexora.inventory.event.LowStockDetectedEvent;
import com.project.NexoraBackend.nexora.notifications.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class LowStockNotificationListener {

	private final NotificationService notificationService;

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
