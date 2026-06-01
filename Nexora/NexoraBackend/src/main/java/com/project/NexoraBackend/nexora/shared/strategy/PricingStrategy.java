package com.project.NexoraBackend.nexora.shared.strategy;

import java.math.BigDecimal;

// Strategy interface for turning a cost + desired margin into a selling price.
// Lets the pricing formula be swapped without changing callers.
public interface PricingStrategy {

	BigDecimal calculateSellingPrice(BigDecimal cost, BigDecimal marginRate);

}
