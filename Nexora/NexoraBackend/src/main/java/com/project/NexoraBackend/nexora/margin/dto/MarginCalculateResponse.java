package com.project.NexoraBackend.nexora.margin.dto;

import java.math.BigDecimal;

public record MarginCalculateResponse(BigDecimal cost, BigDecimal margin, BigDecimal suggestedSellingPrice) {}
