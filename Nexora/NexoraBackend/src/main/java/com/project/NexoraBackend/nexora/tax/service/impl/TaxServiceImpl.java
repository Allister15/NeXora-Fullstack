package com.project.NexoraBackend.nexora.tax.service.impl;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxContext;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxResult;
import com.project.NexoraBackend.nexora.tax.dto.TaxProfileResponse;
import com.project.NexoraBackend.nexora.tax.dto.TransactionTaxResult;
import com.project.NexoraBackend.nexora.tax.dto.UpdateTaxProfileRequest;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import com.project.NexoraBackend.nexora.tax.mapper.TaxProfileMapper;
import com.project.NexoraBackend.nexora.tax.repository.MerchantTaxProfileRepository;
import com.project.NexoraBackend.nexora.tax.service.TaxService;
import com.project.NexoraBackend.nexora.tax.service.TaxStrategyFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

/**
 * Manages each tenant's {@link MerchantTaxProfile} and delegates the actual tax math to the strategy
 * resolved by {@link TaxStrategyFactory}. Holds no tax rules itself (those live in the strategies),
 * so it never changes when a new tax treatment is added.
 */
@Service
@RequiredArgsConstructor
public class TaxServiceImpl implements TaxService {

	private final MerchantTaxProfileRepository profileRepository;
	private final UserRepository userRepository;
	private final SecurityContextHelper securityContextHelper;
	private final TaxStrategyFactory strategyFactory;
	private final TaxProfileMapper mapper;

	@Override
	@Transactional(readOnly = true)
	public TaxProfileResponse getProfile() {
		UUID userId = securityContextHelper.getCurrentUserId();
		return profileRepository.findByUser_Id(userId)
				.map(mapper::toResponse)
				.orElseGet(mapper::defaultResponse);
	}

	@Override
	@Transactional
	public TaxProfileResponse updateProfile(UpdateTaxProfileRequest request) {
		UUID userId = securityContextHelper.getCurrentUserId();

		MerchantTaxProfile profile = profileRepository.findByUser_Id(userId)
				.map(existing -> {
					existing.update(request.entityType(), request.taxRegime(),
							request.vatRegistered(), request.assetValue());
					return existing;
				})
				.orElseGet(() -> {
					User user = userRepository.findById(userId)
							.orElseThrow(() -> new ResourceNotFoundException("User", userId.toString()));
					return new MerchantTaxProfile(user, request.entityType(), request.taxRegime(),
							request.vatRegistered(), request.assetValue());
				});

		return mapper.toResponse(profileRepository.save(profile));
	}

	@Override
	@Transactional(readOnly = true)
	public Optional<MerchantTaxProfile> findProfile(UUID userId) {
		return profileRepository.findByUser_Id(userId);
	}

	@Override
	public TransactionTaxResult computeTransactionTax(MerchantTaxProfile profile, BigDecimal grossAmount) {
		return strategyFactory.resolve(profile).computeTransactionTax(grossAmount, profile);
	}

	@Override
	public IncomeTaxResult computeIncomeTax(MerchantTaxProfile profile, IncomeTaxContext context) {
		return strategyFactory.resolve(profile).computeIncomeTax(context, profile);
	}

}
