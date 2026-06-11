package com.project.NexoraBackend.nexora.tax.mapper;

import com.project.NexoraBackend.nexora.tax.config.TaxConfigProperties;
import com.project.NexoraBackend.nexora.tax.dto.TaxProfileResponse;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class TaxProfileMapper {

	private final TaxConfigProperties config;

	/** Maps a saved profile (configured = true). */
	public TaxProfileResponse toResponse(MerchantTaxProfile profile) {
		return new TaxProfileResponse(
				profile.getId(),
				profile.getEntityType().name(),
				profile.getTaxRegime().name(),
				profile.isVatRegistered(),
				profile.getAssetValue(),
				true
		);
	}

	/** The default (unsaved) profile shown before a tenant configures their taxes. */
	public TaxProfileResponse defaultResponse() {
		return new TaxProfileResponse(
				null,
				config.defaultEntityType().name(),
				config.defaultTaxRegime().name(),
				false,
				BigDecimal.ZERO,
				false
		);
	}

}
