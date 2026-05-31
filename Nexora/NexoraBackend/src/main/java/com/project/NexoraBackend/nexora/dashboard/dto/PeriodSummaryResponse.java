package com.project.NexoraBackend.nexora.dashboard.dto;

import java.math.BigDecimal;

public record PeriodSummaryResponse(
		PeriodMetrics today,
		PeriodMetrics thisWeek,
		PeriodMetrics thisMonth
) {

	public record PeriodMetrics(
			String label,
			BigDecimal revenue,
			BigDecimal netProfit
	) {
	}

}
