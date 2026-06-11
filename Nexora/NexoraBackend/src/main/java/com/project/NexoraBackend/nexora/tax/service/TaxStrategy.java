package com.project.NexoraBackend.nexora.tax.service;

import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxContext;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxResult;
import com.project.NexoraBackend.nexora.tax.dto.TransactionTaxResult;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;

import java.math.BigDecimal;

/**
 * Strategy abstraction over a complete BIR tax treatment. Each concrete strategy encapsulates the
 * statutory rules for one class of taxpayer (VAT, percentage tax, 8% flat, corporate, BMBE) across
 * both layers: the per-transaction tax and the periodic income tax.
 *
 * <p>Callers depend only on this interface and resolve the active strategy via
 * {@code TaxStrategyFactory}, so a new tax treatment can be added as a new implementation without
 * modifying any existing code (Open/Closed Principle).
 */
public interface TaxStrategy {

	/** @return {@code true} if this strategy governs the given tenant's configuration. */
	boolean supports(MerchantTaxProfile profile);

	/** Taxes a single transaction's gross (tax-inclusive) amount. */
	TransactionTaxResult computeTransactionTax(BigDecimal grossAmount, MerchantTaxProfile profile);

	/** Estimates the income-tax liability for a tax period from aggregated financials. */
	IncomeTaxResult computeIncomeTax(IncomeTaxContext context, MerchantTaxProfile profile);

	/** Stable identifier for logging / diagnostics (e.g. "VAT_12"). */
	String code();

}
