package com.project.NexoraBackend.nexora.notifications.service.impl;

import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.notifications.dto.NotificationResponse;
import com.project.NexoraBackend.nexora.notifications.entity.Notification;
import com.project.NexoraBackend.nexora.notifications.entity.NotificationType;
import com.project.NexoraBackend.nexora.notifications.mapper.NotificationMapper;
import com.project.NexoraBackend.nexora.notifications.repository.NotificationRepository;
import com.project.NexoraBackend.nexora.notifications.service.NotificationService;
import com.project.NexoraBackend.nexora.shared.exception.BusinessRuleException;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

// Creates and serves in-app notifications. createLowStockNotification is called
// by the low-stock event listener; list/markAsRead are used by the bell UI.
@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

	private final NotificationRepository notificationRepository;
	private final NotificationMapper notificationMapper;
	private final SecurityContextHelper securityContextHelper;

	// Build and store a low-stock notification for the given user/product.
	@Override
	@Transactional
	public NotificationResponse createLowStockNotification(UUID userId, String productName, int quantity, int threshold) {
		if (userId == null) {
			throw new BusinessRuleException("Notification requires a target user");
		}
		if (productName == null || productName.isBlank()) {
			throw new BusinessRuleException("Notification requires a product name");
		}

		String title = "Low stock alert";
		String message = String.format(
				"\"%s\" is low on stock: %d remaining (threshold %d).",
				productName, quantity, threshold
		);

		Notification notification = new Notification(userId, NotificationType.LOW_STOCK, title, message);
		return notificationMapper.toResponse(notificationRepository.save(notification));
	}

	@Override
	@Transactional(readOnly = true)
	public List<NotificationResponse> listForCurrentUser() {
		UUID userId = securityContextHelper.getCurrentUserId();
		return notificationRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
				.map(notificationMapper::toResponse)
				.toList();
	}

	@Override
	@Transactional
	public NotificationResponse markAsRead(UUID notificationId) {
		UUID userId = securityContextHelper.getCurrentUserId();
		Notification notification = notificationRepository.findByIdAndUserId(notificationId, userId)
				.orElseThrow(() -> new ResourceNotFoundException("Notification", notificationId.toString()));

		notification.markAsRead();
		return notificationMapper.toResponse(notificationRepository.save(notification));
	}

}
