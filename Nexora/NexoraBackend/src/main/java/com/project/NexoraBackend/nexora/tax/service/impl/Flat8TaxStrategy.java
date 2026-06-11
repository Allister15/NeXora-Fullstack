package com.project.NexoraBackend.nexora.tax.service.impl;

import com.project.NexoraBackend.nexora.tax.config.TaxConfigProperties;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxContext;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxResult;
import com.project.NexoraBackend.nexora.tax.dto.TransactionTaxResult;
import com.project.NexoraBackend.nexora.tax.entity.EntityType;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import com.project.NexoraBackend.nexora.tax.entity.TaxRegime;
import com.project.NexoraBackend.nexora.tax.service.TaxStrategy;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Individual on the 8% flat-tax option: income tax = (gross sales − ₱250,000) × 8%, and the
 * taxpayer is entirely exempt from the 3% percentage tax (so transactions carry no tax).
 */
@Component
@RequiredArgsConstructor
public class Flat8TaxStrategy implements TaxStrategy {

	private final TaxConfigProperties config;

	@Override
	public boolean supports(MerchantTaxProfile profile) {
		return profile.getEntityType() == EntityType.INDIVIDUAL
				&& profile.getTaxRegime() == TaxRegime.FLAT_8;
	}

	@Override
	public TransactionTaxResult computeTransactionTax(BigDecimal grossAmount, MerchantTaxProfile profile) {
		// 8% flat tax replaces the percentage tax — no per-transaction tax is withheld.
		return TransactionTaxResult.none(grossAmount.setScale(4, RoundingMode.HALF_UP));
	}

	@Override
	public IncomeTaxResult computeIncomeTax(IncomeTaxContext context, MerchantTaxProfile profile) {
		BigDecimal taxable = context.grossSales().subtract(config.flat8Exemption()).max(BigDecimal.ZERO);
		BigDecimal tax = taxable.multiply(config.flat8Rate()).setScale(4, RoundingMode.HALF_UP);
		return IncomeTaxResult.of(taxable, tax, "8% Flat (over ₱250,000)");
	}

	@Override
	public String code() {
		return "FLAT_8";
	}

}
