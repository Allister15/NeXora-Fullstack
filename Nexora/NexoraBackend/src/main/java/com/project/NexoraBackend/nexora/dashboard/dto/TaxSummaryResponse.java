package com.project.NexoraBackend.nexora.dashboard.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Tax analytics for the dashboard. Headline figures are computed for the current tax year; the
 * {@code monthly} (current-year) and {@code yearly} (all-time) series back the historical charts.
 *
 * <p>The two pie charts are derived from these scalars:
 * <ul>
 *   <li>Revenue breakdown: {@code netRevenue} vs. {@code transactionTaxCollected} (= grossRevenue).</li>
 *   <li>Profit breakdown: {@code afterTaxNetProfit} vs. {@code estimatedIncomeTax} (= preTaxNetProfit).</li>
 * </ul>
 */
public record TaxSummaryResponse(
		int taxYear,
		boolean configured,
		String entityType,
		String taxRegime,
		String incomeTaxBasis,
		BigDecimal grossRevenue,
		BigDecimal netRevenue,
		BigDecimal transactionTaxCollected,
		BigDecimal preTaxNetProfit,
		BigDecimal estimatedIncomeTax,
		BigDecimal afterTaxNetProfit,
		List<TaxPeriodPoint> monthly,
		List<TaxPeriodPoint> yearly
) {

	/** One period bucket of gross revenue, transaction tax collected, and profit. */
	public record TaxPeriodPoint(
			String period,
			BigDecimal grossRevenue,
			BigDecimal transactionTax,
			BigDecimal profit
	) { }

}
