package com.project.NexoraBackend.nexora.margin.service.impl;

import com.project.NexoraBackend.nexora.margin.dto.MarginCalculateRequest;
import com.project.NexoraBackend.nexora.margin.dto.MarginCalculateResponse;
import com.project.NexoraBackend.nexora.margin.service.MarginCalculatorService;
import com.project.NexoraBackend.nexora.shared.strategy.PricingStrategy;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

// Thin service that delegates the actual math to the injected PricingStrategy,
// then echoes the inputs plus the resulting suggested selling price.
@Service
@RequiredArgsConstructor
public class MarginCalculatorServiceImpl implements MarginCalculatorService {

	private final PricingStrategy pricingStrategy;

	@Override
	public MarginCalculateResponse calculate(MarginCalculateRequest request) {
		var price = pricingStrategy.calculateSellingPrice(request.cost(), request.margin());
		return new MarginCalculateResponse(request.cost(), request.margin(), price);
	}

}
