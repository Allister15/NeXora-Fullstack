package com.project.NexoraBackend.nexora.tax.service.support;

import com.project.NexoraBackend.nexora.tax.dto.TransactionTaxResult;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Shared transaction-tax formulas reused by several strategies (VAT-registered individuals,
 * corporations, BMBE, etc.). Treats the recorded selling price as <em>tax-inclusive</em> so that
 * {@code grossAmount = netAmount + taxAmount} always holds — which keeps the revenue pie chart
 * (Net Revenue vs. Tax) internally consistent.
 */
public final class TransactionTaxMath {

	private static final int MONEY_SCALE = 4;

	private TransactionTaxMath() {}

	/** VAT-inclusive: base = gross / (1 + rate); tax = gross − base. */
	public static TransactionTaxResult inclusive(BigDecimal gross, BigDecimal rate) {
		BigDecimal net = gross.divide(BigDecimal.ONE.add(rate), MONEY_SCALE, RoundingMode.HALF_UP);
		BigDecimal tax = gross.subtract(net).setScale(MONEY_SCALE, RoundingMode.HALF_UP);
		return new TransactionTaxResult(scale(gross), net, tax, rate);
	}

	/** Percentage tax (OPT): tax = gross × rate, charged within the gross amount. */
	public static TransactionTaxResult percentage(BigDecimal gross, BigDecimal rate) {
		BigDecimal tax = gross.multiply(rate).setScale(MONEY_SCALE, RoundingMode.HALF_UP);
		BigDecimal net = gross.subtract(tax).setScale(MONEY_SCALE, RoundingMode.HALF_UP);
		return new TransactionTaxResult(scale(gross), net, tax, rate);
	}

	private static BigDecimal scale(BigDecimal v) {
		return v.setScale(MONEY_SCALE, RoundingMode.HALF_UP);
	}

}
