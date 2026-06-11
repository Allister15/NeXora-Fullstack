package com.project.NexoraBackend.nexora.tax.entity;

/**
 * The tenant's chosen tax regime. Determines the transaction tax (VAT vs. percentage tax vs. none)
 * and, for individuals, the income-tax computation method.
 *
 * <ul>
 *   <li>{@code VAT_12} — VAT-registered: 12% VAT recognised per invoice (tax-inclusive).</li>
 *   <li>{@code PERCENTAGE_3} — non-VAT: 3% percentage tax (OPT) on gross sales.</li>
 *   <li>{@code FLAT_8} — individual 8% flat income tax on gross sales over ₱250,000;
 *       exempt from the 3% percentage tax.</li>
 *   <li>{@code GRADUATED_OSD} — graduated income tax using the Optional Standard Deduction
 *       (taxable income = gross sales × 60%).</li>
 *   <li>{@code GRADUATED_ITEMIZED} — graduated income tax using itemised deductions
 *       (taxable income = revenue − expenses).</li>
 * </ul>
 */
public enum TaxRegime {
	VAT_12,
	PERCENTAGE_3,
	FLAT_8,
	GRADUATED_OSD,
	GRADUATED_ITEMIZED
}
