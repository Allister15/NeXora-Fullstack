package com.project.NexoraBackend.nexora.dashboard.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
		Summary summary,
		List<ChartPoint> monthlyRevenue,
		List<CategorySlice> expenseDistribution,
		List<ChartPoint> profitTrend
) {
	public record Summary(
			BigDecimal totalRevenue,
			BigDecimal totalExpenses,
			BigDecimal netIncome,
			BigDecimal inventoryValue
	) {}

	public record ChartPoint(String period, BigDecimal value) {}

	public record CategorySlice(String category, BigDecimal amount) {}
}
