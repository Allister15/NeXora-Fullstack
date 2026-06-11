package com.project.NexoraBackend.nexora.dashboard.service;

import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.CategorySlice;
import com.project.NexoraBackend.nexora.dashboard.dto.MetricSeriesResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MetricTrendsResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MetricTrendsResponse.TrendPoint;
import com.project.NexoraBackend.nexora.dashboard.dto.MonthComparisonResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.PeriodSummaryResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.PeriodSummaryResponse.PeriodMetrics;
import com.project.NexoraBackend.nexora.dashboard.dto.ProductBreakdownResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.TaxSummaryResponse;

import java.time.YearMonth;
import java.util.List;

public interface DashboardService {

	DashboardResponse getDashboard();

	MonthComparisonResponse compareMonths(YearMonth monthA, YearMonth monthB);

	PeriodSummaryResponse getPeriodSummary();

	MetricTrendsResponse getTrends();

	// --- Additive (OCP): each new dashboard feature is a new method, not a
	// modification of an existing one. The previous four methods above keep
	// the exact same signatures and behavior they had before.

	/** "This Year" card — revenue & net profit for the current calendar year. */
	PeriodMetrics getYearlyPeriod();

	/** Yearly trend points (one per year of activity), matching the daily/weekly/monthly shape. */
	List<TrendPoint> getYearlyTrend();

	/** Expenses grouped by category, sorted by descending amount. */
	List<CategorySlice> getExpenseBreakdown();

	/** Top {@code topN} products by units sold; remaining products folded into an "Other" slice. */
	ProductBreakdownResponse getProductBreakdown(int topN);

	/** Revenue + profit (extensible to N metrics) over the last {@code months} months. */
	MetricSeriesResponse getRevenueProfitOverview(int months);

	/** Tax analytics: transaction tax collected and estimated income-tax liability for the tax year. */
	TaxSummaryResponse getTaxSummary();

}
