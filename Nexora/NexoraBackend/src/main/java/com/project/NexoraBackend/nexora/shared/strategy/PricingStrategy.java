package com.project.NexoraBackend.nexora.shared.strategy;

import java.math.BigDecimal;

public interface PricingStrategy {

	BigDecimal calculateSellingPrice(BigDecimal cost, BigDecimal marginRate);

}
