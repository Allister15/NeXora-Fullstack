package com.project.NexoraBackend.nexora.tax.dto;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Outcome of an income-tax computation for a tax period.
 *
 * @param taxableBase   the amount the tax was computed on (taxable income / gross sales).
 * @param taxDue        the estimated income-tax liability.
 * @param effectiveRate taxDue / taxableBase (0 when the base is zero), for display.
 * @param basis         human-readable description of the rule applied (e.g. "RCIT 20%", "MCIT 2%").
 */
public record IncomeTaxResult(
		BigDecimal taxableBase,
		BigDecimal taxDue,
		BigDecimal effectiveRate,
		String basis
) {

	/** Builds a result, deriving the effective rate from the base and tax. */
	public static IncomeTaxResult of(BigDecimal taxableBase, BigDecimal taxDue, String basis) {
		BigDecimal base = taxableBase == null ? BigDecimal.ZERO : taxableBase;
		BigDecimal tax = taxDue == null ? BigDecimal.ZERO : taxDue;
		BigDecimal rate = base.signum() == 0
				? BigDecimal.ZERO
				: tax.divide(base, 6, RoundingMode.HALF_UP);
		return new IncomeTaxResult(base, tax, rate, basis);
	}

	public static IncomeTaxResult exempt(String basis) {
		return new IncomeTaxResult(BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, basis);
	}

}
