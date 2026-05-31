package com.project.NexoraBackend.nexora.ai.service;

import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.CategorySlice;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.ChartPoint;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.Summary;
import com.project.NexoraBackend.nexora.dashboard.service.DashboardService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BusinessContextServiceTest {

	@Mock private DashboardService dashboardService;
	@InjectMocks private BusinessContextService businessContextService;

	@Test
	void buildBusinessContext_includesRealFinancialFigures() {
		DashboardResponse dashboard = new DashboardResponse(
				new Summary(
						new BigDecimal("1000"),
						new BigDecimal("400"),
						new BigDecimal("600"),
						new BigDecimal("250")
				),
				List.of(new ChartPoint("2026-05", new BigDecimal("1000"))),
				List.of(new CategorySlice("RENT", new BigDecimal("400"))),
				List.of(new ChartPoint("2026-05", new BigDecimal("600")))
		);
		when(dashboardService.getDashboard()).thenReturn(dashboard);

		String context = businessContextService.buildBusinessContext();

		assertTrue(context.contains("Total revenue: 1000"));
		assertTrue(context.contains("Total expenses: 400"));
		assertTrue(context.contains("Net income: 600"));
		assertTrue(context.contains("Inventory value: 250"));
		assertTrue(context.contains("RENT: 400"));
		assertTrue(context.contains("2026-05: 600"));
	}

	@Test
	void buildBusinessContext_returnsEmptyWhenSummaryMissing() {
		when(dashboardService.getDashboard()).thenReturn(
				new DashboardResponse(null, List.of(), List.of(), List.of())
		);

		assertEquals("", businessContextService.buildBusinessContext());
	}
}
