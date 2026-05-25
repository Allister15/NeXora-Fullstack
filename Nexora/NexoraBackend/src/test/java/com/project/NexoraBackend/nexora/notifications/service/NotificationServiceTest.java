package com.project.NexoraBackend.nexora.notifications.service;

import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.notifications.dto.NotificationResponse;
import com.project.NexoraBackend.nexora.notifications.entity.Notification;
import com.project.NexoraBackend.nexora.notifications.entity.NotificationType;
import com.project.NexoraBackend.nexora.notifications.mapper.NotificationMapper;
import com.project.NexoraBackend.nexora.notifications.repository.NotificationRepository;
import com.project.NexoraBackend.nexora.notifications.service.impl.NotificationServiceImpl;
import com.project.NexoraBackend.nexora.shared.exception.BusinessRuleException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

	@Mock private NotificationRepository notificationRepository;
	@Mock private NotificationMapper notificationMapper;
	@Mock private SecurityContextHelper securityContextHelper;
	@InjectMocks private NotificationServiceImpl notificationService;

	private final UUID userId = UUID.randomUUID();

	@Test
	void createLowStockNotification_persistsLowStockNotification() {
		when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));
		when(notificationMapper.toResponse(any(Notification.class))).thenReturn(
				new NotificationResponse(UUID.randomUUID(), NotificationType.LOW_STOCK, "t", "m", false, Instant.now())
		);

		notificationService.createLowStockNotification(userId, "Widget", 2, 5);

		ArgumentCaptor<Notification> captor = ArgumentCaptor.forClass(Notification.class);
		verify(notificationRepository).save(captor.capture());
		Notification saved = captor.getValue();
		assertEquals(NotificationType.LOW_STOCK, saved.getType());
		assertEquals(userId, saved.getUserId());
		assertFalse(saved.isRead());
	}

	@Test
	void createLowStockNotification_rejectsBlankProductName() {
		assertThrows(BusinessRuleException.class,
				() -> notificationService.createLowStockNotification(userId, "  ", 2, 5));
		verify(notificationRepository, never()).save(any());
	}

	@Test
	void createLowStockNotification_rejectsNullUser() {
		assertThrows(BusinessRuleException.class,
				() -> notificationService.createLowStockNotification(null, "Widget", 2, 5));
		verify(notificationRepository, never()).save(any());
	}

}
