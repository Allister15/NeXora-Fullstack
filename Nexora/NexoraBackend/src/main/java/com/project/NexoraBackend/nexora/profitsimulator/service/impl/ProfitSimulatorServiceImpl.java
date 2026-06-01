package com.project.NexoraBackend.nexora.profitsimulator.service.impl;

import com.project.NexoraBackend.nexora.profitsimulator.dto.ProfitSimulationRequest;
import com.project.NexoraBackend.nexora.profitsimulator.dto.ProfitSimulationResponse;
import com.project.NexoraBackend.nexora.profitsimulator.service.ProfitSimulatorService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

// Stateless profit calculator: revenue = price×units, totalCost = cost×units +
// fixed expenses, netProfit = revenue − totalCost, plus the unit margin percent.
@Service
public class ProfitSimulatorServiceImpl implements ProfitSimulatorService {

	private static final int SCALE = 2;

	// Runs the what-if calculation and rounds money values to 2 decimals.
	@Override
	public ProfitSimulationResponse simulate(ProfitSimulationRequest request) {
		BigDecimal units = BigDecimal.valueOf(request.unitsSold());

		BigDecimal revenue = request.sellingPrice().multiply(units);
		BigDecimal totalCost = request.productCost().multiply(units).add(request.fixedExpenses());
		BigDecimal netProfit = revenue.subtract(totalCost);
		BigDecimal marginPercent = calculateMarginPercent(request.sellingPrice(), request.productCost());

		return new ProfitSimulationResponse(
				revenue.setScale(SCALE, RoundingMode.HALF_UP),
				totalCost.setScale(SCALE, RoundingMode.HALF_UP),
				netProfit.setScale(SCALE, RoundingMode.HALF_UP),
				marginPercent
		);
	}

	/**
	 * Unit gross margin: ((sellingPrice - productCost) / sellingPrice) * 100.
	 * Returns 0 when sellingPrice is zero to avoid division by zero.
	 */
	private BigDecimal calculateMarginPercent(BigDecimal sellingPrice, BigDecimal productCost) {
		if (sellingPrice.compareTo(BigDecimal.ZERO) == 0) {
			return BigDecimal.ZERO.setScale(SCALE, RoundingMode.HALF_UP);
		}
		return sellingPrice.subtract(productCost)
				.divide(sellingPrice, 6, RoundingMode.HALF_UP)
				.multiply(BigDecimal.valueOf(100))
				.setScale(SCALE, RoundingMode.HALF_UP);
	}

}
