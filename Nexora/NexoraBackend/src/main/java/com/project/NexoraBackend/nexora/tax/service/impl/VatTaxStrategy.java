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
 * VAT-registered individual: 12% VAT recognised per invoice (tax-inclusive), with income tax on net
 * taxable income via the TRAIN graduated table (itemised deductions).
 */
@Component
@RequiredArgsConstructor
public class VatTaxStrategy implements TaxStrategy {

	private final TaxConfigProperties config;
	private final GraduatedIncomeTaxCalculator graduated;

	@Override
	public boolean supports(MerchantTaxProfile profile) {
		return profile.getEntityType() == EntityType.INDIVIDUAL
				&& profile.getTaxRegime() == TaxRegime.VAT_12;
	}

	@Override
	public TransactionTaxResult computeTransactionTax(BigDecimal grossAmount, MerchantTaxProfile profile) {
		return TransactionTaxMath.inclusive(grossAmount, config.vatRate());
	}

	@Override
	public IncomeTaxResult computeIncomeTax(IncomeTaxContext context, MerchantTaxProfile profile) {
		BigDecimal taxable = context.netTaxableIncome().max(BigDecimal.ZERO);
		BigDecimal tax = graduated.compute(taxable);
		return IncomeTaxResult.of(taxable, tax, "Graduated (Itemized), VAT-registered");
	}

	@Override
	public String code() {
		return "VAT_12";
	}

}
