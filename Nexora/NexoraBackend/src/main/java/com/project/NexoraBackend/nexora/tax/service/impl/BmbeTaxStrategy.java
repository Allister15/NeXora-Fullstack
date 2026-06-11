package com.project.NexoraBackend.nexora.tax.service.impl;

import com.project.NexoraBackend.nexora.tax.config.TaxConfigProperties;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxContext;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxResult;
import com.project.NexoraBackend.nexora.tax.dto.TransactionTaxResult;
import com.project.NexoraBackend.nexora.tax.entity.EntityType;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import com.project.NexoraBackend.nexora.tax.service.TaxStrategy;
import com.project.NexoraBackend.nexora.tax.service.support.TransactionTaxMath;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Barangay Micro Business Enterprise (BMBE): exempt from income tax (0%) on registered operations,
 * but still liable for the 3% percentage tax on gross revenues.
 */
@Component
@RequiredArgsConstructor
public class BmbeTaxStrategy implements TaxStrategy {

	private final TaxConfigProperties config;

	@Override
	public boolean supports(MerchantTaxProfile profile) {
		return profile.getEntityType() == EntityType.BMBE;
	}

	@Override
	public TransactionTaxResult computeTransactionTax(BigDecimal grossAmount, MerchantTaxProfile profile) {
		return TransactionTaxMath.percentage(grossAmount, config.percentageTaxRate());
	}

	@Override
	public IncomeTaxResult computeIncomeTax(IncomeTaxContext context, MerchantTaxProfile profile) {
		return IncomeTaxResult.exempt("BMBE 0% income tax");
	}

	@Override
	public String code() {
		return "BMBE";
	}

}
