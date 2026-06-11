package com.project.NexoraBackend.nexora.tax.dto;

import java.math.BigDecimal;

/**
 * Outcome of taxing a single transaction's gross amount.
 *
 * @param grossAmount  the invoiced (tax-inclusive) amount.
 * @param netAmount    revenue net of the transaction tax (grossAmount − taxAmount).
 * @param taxAmount    the VAT / percentage tax recognised for this transaction.
 * @param rateApplied  the rate used (e.g. 0.12 or 0.03), snapshotted onto the sale.
 */
public record TransactionTaxResult(
		BigDecimal grossAmount,
		BigDecimal netAmount,
		BigDecimal taxAmount,
		BigDecimal rateApplied
) {

	public static TransactionTaxResult none(BigDecimal grossAmount) {
		return new TransactionTaxResult(grossAmount, grossAmount, BigDecimal.ZERO, BigDecimal.ZERO);
	}

}
