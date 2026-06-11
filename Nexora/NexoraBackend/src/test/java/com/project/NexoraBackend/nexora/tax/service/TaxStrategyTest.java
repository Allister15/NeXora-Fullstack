package com.project.NexoraBackend.nexora.tax.service;

import com.project.NexoraBackend.nexora.tax.config.TaxConfigProperties;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxContext;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxResult;
import com.project.NexoraBackend.nexora.tax.dto.TransactionTaxResult;
import com.project.NexoraBackend.nexora.tax.entity.EntityType;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import com.project.NexoraBackend.nexora.tax.entity.TaxRegime;
import com.project.NexoraBackend.nexora.tax.service.impl.BmbeTaxStrategy;
import com.project.NexoraBackend.nexora.tax.service.impl.CorporateTaxStrategy;
import com.project.NexoraBackend.nexora.tax.service.impl.Flat8TaxStrategy;
import com.project.NexoraBackend.nexora.tax.service.impl.PercentageTaxStrategy;
import com.project.NexoraBackend.nexora.tax.service.impl.VatTaxStrategy;
import com.project.NexoraBackend.nexora.tax.service.support.GraduatedIncomeTaxCalculator;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class TaxStrategyTest {

	private final TaxConfigProperties config = new TaxConfigProperties(
			null, null, null, null, null, null, null, null, null, null, null, null, null);
	private final GraduatedIncomeTaxCalculator graduated = new GraduatedIncomeTaxCalculator();

	private final VatTaxStrategy vat = new VatTaxStrategy(config, graduated);
	private final PercentageTaxStrategy percentage = new PercentageTaxStrategy(config, graduated);
	private final Flat8TaxStrategy flat8 = new Flat8TaxStrategy(config);
	private final CorporateTaxStrategy corporate = new CorporateTaxStrategy(config);
	private final BmbeTaxStrategy bmbe = new BmbeTaxStrategy(config);

	private final TaxStrategyFactory factory = new TaxStrategyFactory(
			List.of(bmbe, corporate, flat8, vat, percentage));

	private static MerchantTaxProfile profile(EntityType type, TaxRegime regime, boolean vatReg, String assets) {
		return new MerchantTaxProfile(null, type, regime, vatReg, new BigDecimal(assets));
	}

	private static void assertMoney(String expected, BigDecimal actual) {
		assertEquals(0, new BigDecimal(expected).compareTo(actual),
				() -> "expected " + expected + " but was " + actual);
	}

	@Test
	void vat_isInclusiveTwelvePercent() {
		MerchantTaxProfile p = profile(EntityType.INDIVIDUAL, TaxRegime.VAT_12, true, "0");
		TransactionTaxResult r = vat.computeTransactionTax(new BigDecimal("1120"), p);
		assertMoney("1000", r.netAmount());   // 1120 / 1.12
		assertMoney("120", r.taxAmount());    // 1120 - 1000
		assertMoney("0.12", r.rateApplied());
	}

	@Test
	void percentage_isThreePercentOfGross() {
		MerchantTaxProfile p = profile(EntityType.INDIVIDUAL, TaxRegime.PERCENTAGE_3, false, "0");
		TransactionTaxResult r = percentage.computeTransactionTax(new BigDecimal("1000"), p);
		assertMoney("30", r.taxAmount());     // 1000 * 0.03
		assertMoney("970", r.netAmount());
	}

	@Test
	void flat8_taxesGrossOver250kAndHasNoTransactionTax() {
		MerchantTaxProfile p = profile(EntityType.INDIVIDUAL, TaxRegime.FLAT_8, false, "0");

		// 8% flat replaces the percentage tax → no per-transaction tax.
		assertMoney("0", flat8.computeTransactionTax(new BigDecimal("1000"), p).taxAmount());

		// (500,000 - 250,000) * 8% = 20,000
		IncomeTaxResult income = flat8.computeIncomeTax(
				new IncomeTaxContext(new BigDecimal("500000"), new BigDecimal("300000"),
						new BigDecimal("300000"), BigDecimal.ZERO), p);
		assertMoney("20000", income.taxDue());
	}

	@Test
	void corporate_usesRcitWhenHigherThanMcit() {
		MerchantTaxProfile p = profile(EntityType.CORPORATION, TaxRegime.VAT_12, true, "50000000");
		// net taxable 1,000,000 (≤5M, assets ≤100M → 20%) → RCIT 200,000; MCIT 2% of 1,200,000 = 24,000.
		IncomeTaxResult r = corporate.computeIncomeTax(
				new IncomeTaxContext(new BigDecimal("1200000"), new BigDecimal("1200000"),
						new BigDecimal("1000000"), new BigDecimal("50000000")), p);
		assertMoney("200000", r.taxDue());
	}

	@Test
	void corporate_fallsBackToMcitFloor() {
		MerchantTaxProfile p = profile(EntityType.CORPORATION, TaxRegime.PERCENTAGE_3, false, "10000000");
		// net taxable 100,000 → RCIT 20,000; MCIT 2% of 5,000,000 = 100,000 → MCIT wins.
		IncomeTaxResult r = corporate.computeIncomeTax(
				new IncomeTaxContext(new BigDecimal("5000000"), new BigDecimal("5000000"),
						new BigDecimal("100000"), new BigDecimal("10000000")), p);
		assertMoney("100000", r.taxDue());
		assertEquals("MCIT 2% (floor)", r.basis());
	}

	@Test
	void bmbe_isIncomeTaxExemptButPaysPercentageTax() {
		MerchantTaxProfile p = profile(EntityType.BMBE, TaxRegime.PERCENTAGE_3, false, "0");
		assertMoney("30", bmbe.computeTransactionTax(new BigDecimal("1000"), p).taxAmount());
		assertMoney("0", bmbe.computeIncomeTax(
				new IncomeTaxContext(new BigDecimal("1000"), new BigDecimal("500"),
						new BigDecimal("400"), BigDecimal.ZERO), p).taxDue());
	}

	@Test
	void graduatedTable_matchesTrainBrackets() {
		assertMoney("0", graduated.compute(new BigDecimal("250000")));
		assertMoney("22500", graduated.compute(new BigDecimal("400000")));
		assertMoney("102500", graduated.compute(new BigDecimal("800000")));
		assertMoney("402500", graduated.compute(new BigDecimal("2000000")));
	}

	@Test
	void factory_resolvesStrategyFromProfile() {
		assertEquals("VAT_12", factory.resolve(
				profile(EntityType.INDIVIDUAL, TaxRegime.VAT_12, true, "0")).code());
		assertEquals("FLAT_8", factory.resolve(
				profile(EntityType.INDIVIDUAL, TaxRegime.FLAT_8, false, "0")).code());
		assertEquals("PERCENTAGE_3", factory.resolve(
				profile(EntityType.INDIVIDUAL, TaxRegime.GRADUATED_OSD, false, "0")).code());
		assertEquals("CORPORATE", factory.resolve(
				profile(EntityType.CORPORATION, TaxRegime.VAT_12, true, "0")).code());
		assertEquals("BMBE", factory.resolve(
				profile(EntityType.BMBE, TaxRegime.PERCENTAGE_3, false, "0")).code());
	}

}
