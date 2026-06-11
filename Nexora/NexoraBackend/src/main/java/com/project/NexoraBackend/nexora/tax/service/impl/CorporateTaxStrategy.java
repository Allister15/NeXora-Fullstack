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
import java.math.RoundingMode;

/**
 * Domestic corporation. Transaction tax is 12% VAT (if VAT-registered) or the 3% percentage tax.
 * Income tax is the higher of:
 * <ul>
 *   <li><b>RCIT</b> — 20% if net taxable income ≤ ₱5,000,000 <em>and</em> total assets ≤ ₱100,000,000;
 *       otherwise 25%.</li>
 *   <li><b>MCIT</b> — 2% of gross income (the minimum corporate income tax floor).</li>
 * </ul>
 */
@Component
@RequiredArgsConstructor
public class CorporateTaxStrategy implements TaxStrategy {

	private final TaxConfigProperties config;

	@Override
	public boolean supports(MerchantTaxProfile profile) {
		return profile.getEntityType() == EntityType.CORPORATION;
	}

	@Override
	public TransactionTaxResult computeTransactionTax(BigDecimal grossAmount, MerchantTaxProfile profile) {
		if (profile.isEffectivelyVatRegistered()) {
			return TransactionTaxMath.inclusive(grossAmount, config.vatRate());
		}
		return TransactionTaxMath.percentage(grossAmount, config.percentageTaxRate());
	}

	@Override
	public IncomeTaxResult computeIncomeTax(IncomeTaxContext context, MerchantTaxProfile profile) {
		BigDecimal netTaxable = context.netTaxableIncome().max(BigDecimal.ZERO);
		BigDecimal grossIncome = context.grossIncome().max(BigDecimal.ZERO);

		boolean qualifiesForLowerRate =
				netTaxable.compareTo(config.rcitNetIncomeThreshold()) <= 0
						&& context.assetValue().compareTo(config.rcitAssetThreshold()) <= 0;
		BigDecimal rcitRate = qualifiesForLowerRate ? config.rcitRegularRate() : config.rcitHigherRate();

		BigDecimal rcit = netTaxable.multiply(rcitRate).setScale(4, RoundingMode.HALF_UP);
		BigDecimal mcit = grossIncome.multiply(config.mcitRate()).setScale(4, RoundingMode.HALF_UP);

		// The 2% MCIT is a floor: the corporation pays whichever is higher.
		if (mcit.compareTo(rcit) > 0) {
			return IncomeTaxResult.of(grossIncome, mcit, "MCIT 2% (floor)");
		}
		String basis = "RCIT " + rcitRate.multiply(BigDecimal.valueOf(100)).stripTrailingZeros().toPlainString() + "%";
		return IncomeTaxResult.of(netTaxable, rcit, basis);
	}

	@Override
	public String code() {
		return "CORPORATE";
	}

}
