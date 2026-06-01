package com.project.NexoraBackend.nexora.admin.controller;

import com.project.NexoraBackend.nexora.admin.dto.SuspiciousActivityLogResponse;
import com.project.NexoraBackend.nexora.admin.service.AdminModerationService;
import com.project.NexoraBackend.nexora.moderation.dto.SuspicionResult;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// Admin-only moderation endpoints: run a suspicious-activity scan on a user and
// read their recorded activity-log history.
@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
public class AdminModerationController {

	private final AdminModerationService adminModerationService;

	@PostMapping("/{id}/suspicious-activity/scan")
	public ApiResponse<List<SuspicionResult>> scan(@PathVariable UUID id) {
		return ApiResponse.ok("Suspicious-activity scan complete", adminModerationService.scanUser(id));
	}

	@GetMapping("/{id}/suspicious-activity")
	public ApiResponse<List<SuspiciousActivityLogResponse>> logs(@PathVariable UUID id) {
		return ApiResponse.ok(adminModerationService.getActivityLogs(id));
	}

}
