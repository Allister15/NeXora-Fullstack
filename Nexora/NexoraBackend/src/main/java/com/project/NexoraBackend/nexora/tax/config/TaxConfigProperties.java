package com.project.NexoraBackend.nexora.tax.config;

import com.project.NexoraBackend.nexora.tax.entity.EntityType;
import com.project.NexoraBackend.nexora.tax.entity.TaxRegime;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.math.BigDecimal;

/**
 * Statutory tax rates and thresholds, externalised so they can be tuned per environment / tax year
 * without recompiling. Bound from {@code nexora.tax.*} in application.yml. Any {@code null} value
 * falls back to the BIR / EoPT / TRAIN default below.
 */
@ConfigurationProperties(prefix = "nexora.tax")
public record TaxConfigProperties(
		BigDecimal vatRate,
		BigDecimal percentageTaxRate,
		BigDecimal flat8Rate,
		BigDecimal flat8Exemption,
		BigDecimal mcitRate,
		BigDecimal rcitRegularRate,
		BigDecimal rcitHigherRate,
		BigDecimal rcitNetIncomeThreshold,
		BigDecimal rcitAssetThreshold,
		BigDecimal osdRate,
		BigDecimal vatThreshold,
		EntityType defaultEntityType,
		TaxRegime defaultTaxRegime
) {

	public TaxConfigProperties {
		vatRate = orDefault(vatRate, "0.12");
		percentageTaxRate = orDefault(percentageTaxRate, "0.03");
		flat8Rate = orDefault(flat8Rate, "0.08");
		flat8Exemption = orDefault(flat8Exemption, "250000");
		mcitRate = orDefault(mcitRate, "0.02");
		rcitRegularRate = orDefault(rcitRegularRate, "0.20");
		rcitHigherRate = orDefault(rcitHigherRate, "0.25");
		rcitNetIncomeThreshold = orDefault(rcitNetIncomeThreshold, "5000000");
		rcitAssetThreshold = orDefault(rcitAssetThreshold, "100000000");
		osdRate = orDefault(osdRate, "0.40");
		vatThreshold = orDefault(vatThreshold, "3000000");
		defaultEntityType = defaultEntityType == null ? EntityType.INDIVIDUAL : defaultEntityType;
		defaultTaxRegime = defaultTaxRegime == null ? TaxRegime.PERCENTAGE_3 : defaultTaxRegime;
	}

	/** Taxable-income retention factor under OSD (1 − OSD rate, e.g. 0.60). */
	public BigDecimal osdTaxableFactor() {
		return BigDecimal.ONE.subtract(osdRate);
	}

	private static BigDecimal orDefault(BigDecimal value, String fallback) {
		return value == null ? new BigDecimal(fallback) : value;
	}

}
