package com.project.NexoraBackend.nexora.profitsimulator.service;

import com.project.NexoraBackend.nexora.profitsimulator.dto.ProfitSimulationRequest;
import com.project.NexoraBackend.nexora.profitsimulator.dto.ProfitSimulationResponse;

public interface ProfitSimulatorService {

	ProfitSimulationResponse simulate(ProfitSimulationRequest request);

}
