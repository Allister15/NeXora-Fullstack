package com.project.NexoraBackend.nexora.tax.service.support;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Computes income tax under the TRAIN-law graduated table (effective 2023 onward) for individuals.
 * Shared by the strategies that fall under graduated taxation (VAT and percentage-tax individuals).
 *
 * <pre>
 *   ≤ 250,000              → 0%
 *   250,000 – 400,000      → 15% of excess over 250,000
 *   400,000 – 800,000      → 22,500 + 20% of excess over 400,000
 *   800,000 – 2,000,000    → 102,500 + 25% of excess over 800,000
 *   2,000,000 – 8,000,000  → 402,500 + 30% of excess over 2,000,000
 *   > 8,000,000            → 2,202,500 + 35% of excess over 8,000,000
 * </pre>
 */
@Component
public class GraduatedIncomeTaxCalculator {

	private record Bracket(BigDecimal floor, BigDecimal baseTax, BigDecimal marginalRate) {}

	// Highest floor first so the first bracket whose floor is reached wins.
	private static final Bracket[] BRACKETS = {
			new Bracket(bd("8000000"), bd("2202500"), bd("0.35")),
			new Bracket(bd("2000000"), bd("402500"), bd("0.30")),
			new Bracket(bd("800000"), bd("102500"), bd("0.25")),
			new Bracket(bd("400000"), bd("22500"), bd("0.20")),
			new Bracket(bd("250000"), bd("0"), bd("0.15")),
			new Bracket(bd("0"), bd("0"), bd("0")),
	};

	public BigDecimal compute(BigDecimal taxableIncome) {
		if (taxableIncome == null || taxableIncome.signum() <= 0) {
			return BigDecimal.ZERO.setScale(4, RoundingMode.HALF_UP);
		}
		for (Bracket b : BRACKETS) {
			if (taxableIncome.compareTo(b.floor()) > 0) {
				BigDecimal excess = taxableIncome.subtract(b.floor());
				return b.baseTax()
						.add(excess.multiply(b.marginalRate()))
						.setScale(4, RoundingMode.HALF_UP);
			}
		}
		return BigDecimal.ZERO.setScale(4, RoundingMode.HALF_UP);
	}

	private static BigDecimal bd(String v) {
		return new BigDecimal(v);
	}

}
