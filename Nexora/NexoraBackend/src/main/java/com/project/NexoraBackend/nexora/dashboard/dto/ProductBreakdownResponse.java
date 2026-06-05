package com.project.NexoraBackend.nexora.dashboard.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Aggregated product transaction volume for the dashboard pie chart. {@code topN}
 * products are returned verbatim; remaining products are folded into a single
 * "Other" slice so the chart stays readable regardless of how many distinct
 * products the user has created.
 */
public record ProductBreakdownResponse(
		List<ProductSlice> slices,
		long totalUnits,
		BigDecimal totalRevenue,
		int distinctProducts
) {

	public record ProductSlice(
			String productName,
			long units,
			BigDecimal revenue,
			boolean aggregate
	) {
	}

}
