package com.project.NexoraBackend.nexora.tax.dto;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * The tenant's tax configuration as shown in the settings panel.
 *
 * @param configured {@code false} when the tenant has not saved a profile yet — the other fields
 *                   then carry system defaults and no transaction/income tax is applied to sales.
 */
public record TaxProfileResponse(
		UUID id,
		String entityType,
		String taxRegime,
		boolean vatRegistered,
		BigDecimal assetValue,
		boolean configured
) { }
