package com.project.NexoraBackend.nexora.notifications.controller;

import com.project.NexoraBackend.nexora.notifications.dto.NotificationResponse;
import com.project.NexoraBackend.nexora.notifications.service.NotificationService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

	private final NotificationService notificationService;

	@GetMapping
	public ApiResponse<List<NotificationResponse>> list() {
		return ApiResponse.ok(notificationService.listForCurrentUser());
	}

	@PatchMapping("/{id}/read")
	public ApiResponse<NotificationResponse> markRead(@PathVariable UUID id) {
		return ApiResponse.ok("Notification marked as read", notificationService.markAsRead(id));
	}

}
