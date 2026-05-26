package com.project.NexoraBackend.nexora.profitsimulator.dto;

import java.math.BigDecimal;

/*
 * Result of a profit simulation.
 *
 * <ul>
 *   <li>{@code revenue} = sellingPrice * unitsSold</li>
 *   <li>{@code totalCost} = (productCost * unitsSold) + fixedExpenses</li>
 *   <li>{@code netProfit} = revenue - totalCost</li>
 *   <li>{@code marginPercent} = ((sellingPrice - productCost) / sellingPrice) * 100</li>
 * </ul>
 */
public record ProfitSimulationResponse(
		BigDecimal revenue,
		BigDecimal totalCost,
		BigDecimal netProfit,
		BigDecimal marginPercent
) {}
