package com.project.NexoraBackend.nexora.shared.strategy;

import com.project.NexoraBackend.nexora.shared.exception.BusinessRuleException;
import com.project.NexoraBackend.nexora.shared.strategy.MarginPricingStrategy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class MarginPricingStrategyTest {

	private MarginPricingStrategy strategy;

	@BeforeEach
	void setUp() {
		strategy = new MarginPricingStrategy();
	}

	@Test
	void calculateSellingPrice_appliesInverseMarginFormula() {
		BigDecimal result = strategy.calculateSellingPrice(new BigDecimal("100"), new BigDecimal("0.30"));

		assertEquals(new BigDecimal("142.8571"), result);
	}

	@Test
	void calculateSellingPrice_rejectsInvalidCost() {
		assertThrows(BusinessRuleException.class, () ->
				strategy.calculateSellingPrice(BigDecimal.ZERO, new BigDecimal("0.30")));
	}

	@Test
	void calculateSellingPrice_rejectsInvalidMargin() {
		assertThrows(BusinessRuleException.class, () ->
				strategy.calculateSellingPrice(new BigDecimal("100"), new BigDecimal("1.00")));
	}

}
