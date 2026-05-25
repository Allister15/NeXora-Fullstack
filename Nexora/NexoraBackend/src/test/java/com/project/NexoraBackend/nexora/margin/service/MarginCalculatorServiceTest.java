package com.project.NexoraBackend.nexora.margin.service;

import com.project.NexoraBackend.nexora.margin.dto.MarginCalculateRequest;
import com.project.NexoraBackend.nexora.margin.service.MarginCalculatorService;
import com.project.NexoraBackend.nexora.margin.service.impl.MarginCalculatorServiceImpl;
import com.project.NexoraBackend.nexora.shared.strategy.MarginPricingStrategy;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class MarginCalculatorServiceTest {

	private final MarginCalculatorService service = new MarginCalculatorServiceImpl(new MarginPricingStrategy());

	@Test
	void calculate_returnsSuggestedPrice() {
		var result = service.calculate(new MarginCalculateRequest(new BigDecimal("100"), new BigDecimal("0.30")));
		assertEquals(new BigDecimal("142.8571"), result.suggestedSellingPrice());
	}

}
