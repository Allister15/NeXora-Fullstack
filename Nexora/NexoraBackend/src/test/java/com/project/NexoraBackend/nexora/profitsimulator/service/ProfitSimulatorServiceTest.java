package com.project.NexoraBackend.nexora.profitsimulator.service;

import com.project.NexoraBackend.nexora.profitsimulator.dto.ProfitSimulationRequest;
import com.project.NexoraBackend.nexora.profitsimulator.dto.ProfitSimulationResponse;
import com.project.NexoraBackend.nexora.profitsimulator.service.impl.ProfitSimulatorServiceImpl;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ProfitSimulatorServiceTest {

	private final ProfitSimulatorService service = new ProfitSimulatorServiceImpl();

	@Test
	void simulate_computesRevenueTotalCostAndNetProfit() {
		ProfitSimulationResponse result = service.simulate(new ProfitSimulationRequest(
				new BigDecimal("50"), new BigDecimal("100"), 20, new BigDecimal("300")));

		assertEquals(new BigDecimal("2000.00"), result.revenue());
		assertEquals(new BigDecimal("1300.00"), result.totalCost());
		assertEquals(new BigDecimal("700.00"), result.netProfit());
		assertEquals(new BigDecimal("50.00"), result.marginPercent());
	}

	@Test
	void simulate_zeroUnits_onlyFixedExpensesDriveALoss() {
		ProfitSimulationResponse result = service.simulate(new ProfitSimulationRequest(
				new BigDecimal("50"), new BigDecimal("100"), 0, new BigDecimal("300")));

		assertEquals(new BigDecimal("0.00"), result.revenue());
		assertEquals(new BigDecimal("300.00"), result.totalCost());
		assertEquals(new BigDecimal("-300.00"), result.netProfit());
		assertEquals(new BigDecimal("50.00"), result.marginPercent());
	}

	@Test
	void simulate_handlesDecimalInputs() {
		ProfitSimulationResponse result = service.simulate(new ProfitSimulationRequest(
				new BigDecimal("12.50"), new BigDecimal("19.99"), 3, new BigDecimal("10.00")));

		assertEquals(new BigDecimal("59.97"), result.revenue());
		assertEquals(new BigDecimal("47.50"), result.totalCost());
		assertEquals(new BigDecimal("12.47"), result.netProfit());
		assertEquals(new BigDecimal("37.47"), result.marginPercent());
	}

	@Test
	void simulate_zeroSellingPrice_yieldsZeroMarginWithoutDivideByZero() {
		ProfitSimulationResponse result = service.simulate(new ProfitSimulationRequest(
				new BigDecimal("50"), new BigDecimal("0"), 10, new BigDecimal("100")));

		assertEquals(new BigDecimal("0.00"), result.revenue());
		assertEquals(new BigDecimal("600.00"), result.totalCost());
		assertEquals(new BigDecimal("-600.00"), result.netProfit());
		assertEquals(new BigDecimal("0.00"), result.marginPercent());
	}

}
