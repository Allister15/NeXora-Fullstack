package com.project.NexoraBackend.nexora.tax.service.impl;

import com.project.NexoraBackend.nexora.tax.config.TaxConfigProperties;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxContext;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxResult;
import com.project.NexoraBackend.nexora.tax.dto.TransactionTaxResult;
import com.project.NexoraBackend.nexora.tax.entity.EntityType;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import com.project.NexoraBackend.nexora.tax.entity.TaxRegime;
import com.project.NexoraBackend.nexora.tax.service.TaxStrategy;
import com.project.NexoraBackend.nexora.tax.service.support.GraduatedIncomeTaxCalculator;
import com.project.NexoraBackend.nexora.tax.service.support.TransactionTaxMath;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Non-VAT individual (gross sales ≤ ₱3,000,000): 3% percentage tax (OPT) on each transaction, with
 * graduated income tax. The income base depends on the chosen deduction method:
 * <ul>
 *   <li>{@code GRADUATED_OSD} — taxable income = gross sales × 60% (Optional Standard Deduction).</li>
 *   <li>{@code PERCENTAGE_3} / {@code GRADUATED_ITEMIZED} — taxable income = revenue − expenses.</li>
 * </ul>
 */
@Component
@RequiredArgsConstructor
public class PercentageTaxStrategy implements TaxStrategy {

	private final TaxConfigProperties config;
	private final GraduatedIncomeTaxCalculator graduated;

	@Override
	public boolean supports(MerchantTaxProfile profile) {
		if (profile.getEntityType() != EntityType.INDIVIDUAL) {
			return false;
		}
		TaxRegime regime = profile.getTaxRegime();
		return regime == TaxRegime.PERCENTAGE_3
				|| regime == TaxRegime.GRADUATED_OSD
				|| regime == TaxRegime.GRADUATED_ITEMIZED;
	}

	@Override
	public TransactionTaxResult computeTransactionTax(BigDecimal grossAmount, MerchantTaxProfile profile) {
		return TransactionTaxMath.percentage(grossAmount, config.percentageTaxRate());
	}

	@Override
	public IncomeTaxResult computeIncomeTax(IncomeTaxContext context, MerchantTaxProfile profile) {
		if (profile.getTaxRegime() == TaxRegime.GRADUATED_OSD) {
			BigDecimal taxable = context.grossSales().max(BigDecimal.ZERO)
					.multiply(config.osdTaxableFactor());
			BigDecimal tax = graduated.compute(taxable);
			return IncomeTaxResult.of(taxable, tax, "Graduated (OSD 40%)");
		}
		BigDecimal taxable = context.netTaxableIncome().max(BigDecimal.ZERO);
		BigDecimal tax = graduated.compute(taxable);
		return IncomeTaxResult.of(taxable, tax, "Graduated (Itemized)");
	}

	@Override
	public String code() {
		return "PERCENTAGE_3";
	}

}
