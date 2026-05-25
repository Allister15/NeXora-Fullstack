package com.project.NexoraBackend.nexora.margin.service;

import com.project.NexoraBackend.nexora.margin.dto.MarginCalculateRequest;
import com.project.NexoraBackend.nexora.margin.dto.MarginCalculateResponse;

public interface MarginCalculatorService {

	MarginCalculateResponse calculate(MarginCalculateRequest request);

}
