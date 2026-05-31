package com.project.NexoraBackend.nexora.dashboard.service;

import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MetricTrendsResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MonthComparisonResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.PeriodSummaryResponse;

import java.time.YearMonth;

public interface DashboardService {

	DashboardResponse getDashboard();

	MonthComparisonResponse compareMonths(YearMonth monthA, YearMonth monthB);

	PeriodSummaryResponse getPeriodSummary();

	MetricTrendsResponse getTrends();

}
