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

// Read-only analytics endpoints. Each one aggregates the current user's sales,
// expenses, and inventory into a different view for the dashboard UI.
@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

	private final DashboardService dashboardService;

	// Headline totals + monthly revenue / expense-by-category / net-profit series.
	@GetMapping
	public ApiResponse<DashboardResponse> getDashboard() {
		return ApiResponse.ok(dashboardService.getDashboard());
	}

	// Side-by-side comparison of two months (yyyy-MM) with the delta between them.
	@GetMapping("/compare")
	public ApiResponse<MonthComparisonResponse> compareMonths(
			@RequestParam @DateTimeFormat(pattern = "yyyy-MM") YearMonth monthA,
			@RequestParam @DateTimeFormat(pattern = "yyyy-MM") YearMonth monthB
	) {
		return ApiResponse.ok(dashboardService.compareMonths(monthA, monthB));
	}

	// Today / this-week / this-month revenue and net-profit cards.
	@GetMapping("/periods")
	public ApiResponse<PeriodSummaryResponse> getPeriodSummary() {
		return ApiResponse.ok(dashboardService.getPeriodSummary());
	}

	// Daily/weekly/monthly time-series for the trend line graph.
	@GetMapping("/trends")
	public ApiResponse<MetricTrendsResponse> getTrends() {
		return ApiResponse.ok(dashboardService.getTrends());
	}

}
