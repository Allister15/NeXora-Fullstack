package com.project.NexoraBackend.nexora.tax.dto;

import java.math.BigDecimal;

/**
 * Aggregated financials (for a tax period) fed into an income-tax computation.
 *
 * @param grossSales       VAT-exclusive sales — the base for OSD, the 8% flat tax, and the VAT cap.
 * @param grossIncome      sales − cost of goods sold — the base for the 2% MCIT.
 * @param netTaxableIncome gross income − operating expenses — the base for RCIT / itemised graduated.
 * @param assetValue       total assets — decides the 20% vs. 25% corporate rate.
 */
public record IncomeTaxContext(
		BigDecimal grossSales,
		BigDecimal grossIncome,
		BigDecimal netTaxableIncome,
		BigDecimal assetValue
) { }
