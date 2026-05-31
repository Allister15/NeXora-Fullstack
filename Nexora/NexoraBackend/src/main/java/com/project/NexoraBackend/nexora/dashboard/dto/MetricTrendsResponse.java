package com.project.NexoraBackend.nexora.dashboard.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Time-series data for the dashboard line graphs. Each list is the full history
 * (oldest first) at its granularity, spanning from the first recorded activity
 * up to today, so the frontend can plot daily, weekly, and monthly trends.
 */
public record MetricTrendsResponse(
		List<TrendPoint> daily,
		List<TrendPoint> weekly,
		List<TrendPoint> monthly
) {

	public record TrendPoint(
			String label,
			BigDecimal revenue,
			BigDecimal netProfit
	) {
	}

}
