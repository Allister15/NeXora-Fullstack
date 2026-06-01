package com.project.NexoraBackend.nexora.profitsimulator.controller;

import com.project.NexoraBackend.nexora.profitsimulator.dto.ProfitSimulationRequest;
import com.project.NexoraBackend.nexora.profitsimulator.dto.ProfitSimulationResponse;
import com.project.NexoraBackend.nexora.profitsimulator.service.ProfitSimulatorService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// Endpoint for the "what-if" profit simulator. Pure calculator over the inputs
// in the request body — not tied to the user's real inventory or sales.
@RestController
@RequestMapping("/api/v1/profit-simulator")
@RequiredArgsConstructor
public class ProfitSimulatorController {

	private final ProfitSimulatorService profitSimulatorService;

	// Compute revenue / total cost / net profit / margin% for the given scenario.
	@PostMapping("/calculate")
	public ApiResponse<ProfitSimulationResponse> calculate(@Valid @RequestBody ProfitSimulationRequest request) {
		return ApiResponse.ok(profitSimulatorService.simulate(request));
	}

}
