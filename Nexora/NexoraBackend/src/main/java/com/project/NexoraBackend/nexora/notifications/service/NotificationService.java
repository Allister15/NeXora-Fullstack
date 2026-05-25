package com.project.NexoraBackend.nexora.notifications.service;

import com.project.NexoraBackend.nexora.notifications.dto.NotificationResponse;

import java.util.List;
import java.util.UUID;

public interface NotificationService {

	NotificationResponse createLowStockNotification(UUID userId, String productName, int quantity, int threshold);

	List<NotificationResponse> listForCurrentUser();

	NotificationResponse markAsRead(UUID notificationId);

}
