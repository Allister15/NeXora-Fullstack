package com.project.NexoraBackend.nexora.tax.service;

import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxContext;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxResult;
import com.project.NexoraBackend.nexora.tax.dto.TaxProfileResponse;
import com.project.NexoraBackend.nexora.tax.dto.TransactionTaxResult;
import com.project.NexoraBackend.nexora.tax.dto.UpdateTaxProfileRequest;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

public interface TaxService {

	/** Current user's saved tax configuration, or system defaults if none has been saved. */
	TaxProfileResponse getProfile();

	/** Create or update the current user's tax configuration. */
	TaxProfileResponse updateProfile(UpdateTaxProfileRequest request);

	/** The saved profile for a tenant, if any (empty → no tax should be applied). */
	Optional<MerchantTaxProfile> findProfile(UUID userId);

	/** Resolves the active strategy for the profile and taxes a single transaction's gross amount. */
	TransactionTaxResult computeTransactionTax(MerchantTaxProfile profile, BigDecimal grossAmount);

	/** Resolves the active strategy and estimates the period income-tax liability. */
	IncomeTaxResult computeIncomeTax(MerchantTaxProfile profile, IncomeTaxContext context);

}
