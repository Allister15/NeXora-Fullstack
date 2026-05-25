package com.project.NexoraBackend.nexora.dashboard.dto;

import java.math.BigDecimal;

public record MonthComparisonResponse(
		MonthSummary monthA,
		MonthSummary monthB,
		MonthDelta delta
) {
	public record MonthSummary(
			String period,
			BigDecimal revenue,
			BigDecimal expenses,
			BigDecimal grossProfit,
			BigDecimal netProfit
	) {}

	public record MonthDelta(
			BigDecimal revenue,
			BigDecimal expenses,
			BigDecimal grossProfit,
			BigDecimal netProfit
	) {}
}
