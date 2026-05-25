package com.project.NexoraBackend.nexora.notifications.mapper;

import com.project.NexoraBackend.nexora.notifications.dto.NotificationResponse;
import com.project.NexoraBackend.nexora.notifications.entity.Notification;
import org.springframework.stereotype.Component;

@Component
public class NotificationMapper {

	public NotificationResponse toResponse(Notification notification) {
		return new NotificationResponse(
				notification.getId(),
				notification.getType(),
				notification.getTitle(),
				notification.getMessage(),
				notification.isRead(),
				notification.getCreatedAt()
		);
	}

}
