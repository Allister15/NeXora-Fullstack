package com.project.NexoraBackend.nexora.ai.service;

import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse;
import com.project.NexoraBackend.nexora.dashboard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.stream.Collectors;

// Builds a "system" message containing the current user's live dashboard figures,
// so the AI can answer questions about their real revenue/expenses/inventory
// instead of asking them to paste data.
@Service
@RequiredArgsConstructor
public class BusinessContextService {

	private final DashboardService dashboardService;

	// Pull the user's dashboard summary and format it as a context prompt (empty if none).
	public String buildBusinessContext() {
		DashboardResponse dashboard = dashboardService.getDashboard();
		if (dashboard == null || dashboard.summary() == null) {
			return "";
		}
		return format(dashboard);
	}

	private String format(DashboardResponse dashboard) {
		DashboardResponse.Summary summary = dashboard.summary();
		return """
				The following is the current authenticated user's live business data from their Nexora dashboard. \
				Treat these as the real, authoritative figures for this user and use them directly when answering \
				questions about their revenue, expenses, profit, or inventory. Do not ask the user to paste data \
				that already appears here.

				All monetary amounts are in Philippine Peso (₱). Always present money with the ₱ sign, never the dollar sign.

				Financial summary:
				- Total revenue: ₱%s
				- Total expenses: ₱%s
				- Net income: ₱%s
				- Inventory value: ₱%s

				Expenses by category:
				%s

				Monthly net profit trend:
				%s""".formatted(
				summary.totalRevenue(),
				summary.totalExpenses(),
				summary.netIncome(),
				summary.inventoryValue(),
				formatExpenseDistribution(dashboard),
				formatProfitTrend(dashboard)
		);
	}

	private String formatExpenseDistribution(DashboardResponse dashboard) {
		if (dashboard.expenseDistribution() == null || dashboard.expenseDistribution().isEmpty()) {
			return "- (no expenses recorded)";
		}
		return dashboard.expenseDistribution().stream()
				.map(slice -> "- %s: ₱%s".formatted(slice.category(), slice.amount()))
				.collect(Collectors.joining("\n"));
	}

	private String formatProfitTrend(DashboardResponse dashboard) {
		if (dashboard.profitTrend() == null || dashboard.profitTrend().isEmpty()) {
			return "- (no profit history yet)";
		}
		return dashboard.profitTrend().stream()
				.map(point -> "- %s: ₱%s".formatted(point.period(), point.value()))
				.collect(Collectors.joining("\n"));
	}
}
