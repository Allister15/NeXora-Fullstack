package com.project.NexoraBackend.nexora.margin.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.margin.dto.MarginCalculateRequest;
import com.project.NexoraBackend.nexora.margin.dto.MarginCalculateResponse;
import com.project.NexoraBackend.nexora.margin.service.MarginCalculatorService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// Endpoint for the selling-price calculator: given a cost and target margin,
// returns the suggested selling price. Stateless — nothing is persisted.
@RestController
@RequestMapping("/api/v1/margin")
@RequiredArgsConstructor
public class MarginController {

	private final MarginCalculatorService marginCalculatorService;

	// Compute the selling price for the given cost + margin rate.
	@PostMapping("/calculate")
	public ApiResponse<MarginCalculateResponse> calculate(@Valid @RequestBody MarginCalculateRequest request) {
		return ApiResponse.ok(marginCalculatorService.calculate(request));
	}

}
