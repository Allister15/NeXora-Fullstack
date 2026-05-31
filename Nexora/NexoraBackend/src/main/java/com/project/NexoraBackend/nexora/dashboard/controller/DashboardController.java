package com.project.NexoraBackend.nexora.dashboard.controller;

import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MetricTrendsResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MonthComparisonResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.PeriodSummaryResponse;
import com.project.NexoraBackend.nexora.dashboard.service.DashboardService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.YearMonth;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

	private final DashboardService dashboardService;

	@GetMapping
	public ApiResponse<DashboardResponse> getDashboard() {
		return ApiResponse.ok(dashboardService.getDashboard());
	}

	@GetMapping("/compare")
	public ApiResponse<MonthComparisonResponse> compareMonths(
			@RequestParam @DateTimeFormat(pattern = "yyyy-MM") YearMonth monthA,
			@RequestParam @DateTimeFormat(pattern = "yyyy-MM") YearMonth monthB
	) {
		return ApiResponse.ok(dashboardService.compareMonths(monthA, monthB));
	}

	@GetMapping("/periods")
	public ApiResponse<PeriodSummaryResponse> getPeriodSummary() {
		return ApiResponse.ok(dashboardService.getPeriodSummary());
	}

	@GetMapping("/trends")
	public ApiResponse<MetricTrendsResponse> getTrends() {
		return ApiResponse.ok(dashboardService.getTrends());
	}

}
