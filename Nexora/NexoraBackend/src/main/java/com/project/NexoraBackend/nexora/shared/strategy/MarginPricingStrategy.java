package com.project.NexoraBackend.nexora.shared.strategy;

import com.project.NexoraBackend.nexora.shared.exception.BusinessRuleException;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
// Margin-based pricing: sellingPrice = cost / (1 - marginRate). Validates that
// cost > 0 and margin is in [0, 1). The concrete PricingStrategy used by the app.
public class MarginPricingStrategy implements PricingStrategy {

	private static final int SCALE = 4;

	@Override
	public BigDecimal calculateSellingPrice(BigDecimal cost, BigDecimal marginRate) {
		if (cost == null || cost.compareTo(BigDecimal.ZERO) <= 0)
			throw new BusinessRuleException("Cost must be greater than zero");

		if (marginRate == null
				|| marginRate.compareTo(BigDecimal.ZERO) < 0
				|| marginRate.compareTo(BigDecimal.ONE) >= 0) {
			throw new BusinessRuleException("Margin must be between 0 (inclusive) and 1 (exclusive)");
		}

		BigDecimal divisor = BigDecimal.ONE.subtract(marginRate);
		return cost.divide(divisor, SCALE, RoundingMode.HALF_UP);
	}

}
