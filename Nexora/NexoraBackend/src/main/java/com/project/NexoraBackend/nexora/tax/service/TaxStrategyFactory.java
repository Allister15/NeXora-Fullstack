package com.project.NexoraBackend.nexora.tax.service;

import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import com.project.NexoraBackend.nexora.tax.exception.TaxStrategyNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Resolves the active {@link TaxStrategy} for a tenant at runtime. Spring injects every
 * {@code TaxStrategy} bean into {@code strategies}, so registering a new tax treatment is purely
 * additive — drop in a new {@code @Component} implementing {@link TaxStrategy} and the factory picks
 * it up with no change here (Open/Closed Principle).
 */
@Component
@RequiredArgsConstructor
public class TaxStrategyFactory {

	private final List<TaxStrategy> strategies;

	public TaxStrategy resolve(MerchantTaxProfile profile) {
		return strategies.stream()
				.filter(strategy -> strategy.supports(profile))
				.findFirst()
				.orElseThrow(() -> new TaxStrategyNotFoundException(
						profile.getEntityType() + " / " + profile.getTaxRegime()));
	}

}
