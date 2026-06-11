package com.project.NexoraBackend.nexora.tax.entity;

/**
 * BIR taxpayer classification that drives which income-tax rules apply to a tenant.
 *
 * <ul>
 *   <li>{@code INDIVIDUAL} — sole proprietor / self-employed (8% flat or graduated income tax).</li>
 *   <li>{@code CORPORATION} — domestic corporation (RCIT 20%/25% with the 2% MCIT floor).</li>
 *   <li>{@code BMBE} — Barangay Micro Business Enterprise (0% income tax, still 3% percentage tax).</li>
 * </ul>
 */
public enum EntityType {
	INDIVIDUAL,
	CORPORATION,
	BMBE
}
