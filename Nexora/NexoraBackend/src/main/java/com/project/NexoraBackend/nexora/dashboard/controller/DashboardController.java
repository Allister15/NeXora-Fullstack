package com.project.NexoraBackend.nexora.dashboard.controller;

import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse;
import com.project.NexoraBackend.nexora.dashboard.service.DashboardService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

	private final DashboardService dashboardService;

	@GetMapping
	public ApiResponse<DashboardResponse> getDashboard() {
		return ApiResponse.ok(dashboardService.getDashboard());
	}

}
