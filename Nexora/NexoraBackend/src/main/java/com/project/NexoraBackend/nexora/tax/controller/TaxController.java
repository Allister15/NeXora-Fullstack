package com.project.NexoraBackend.nexora.tax.controller;

import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import com.project.NexoraBackend.nexora.tax.dto.TaxProfileResponse;
import com.project.NexoraBackend.nexora.tax.dto.UpdateTaxProfileRequest;
import com.project.NexoraBackend.nexora.tax.service.TaxService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// Manages the authenticated tenant's tax configuration profile. Authenticated by
// default (not in the public allowlist), so it always operates on the current user.
@RestController
@RequestMapping("/api/v1/tax")
@RequiredArgsConstructor
public class TaxController {

	private final TaxService taxService;

	// Current tax profile, or system defaults if the tenant hasn't configured one.
	@GetMapping("/profile")
	public ApiResponse<TaxProfileResponse> getProfile() {
		return ApiResponse.ok(taxService.getProfile());
	}

	// Create or update the tenant's tax profile (entity type, regime, VAT flag, assets).
	@PutMapping("/profile")
	public ApiResponse<TaxProfileResponse> updateProfile(@Valid @RequestBody UpdateTaxProfileRequest request) {
		return ApiResponse.ok("Tax profile updated", taxService.updateProfile(request));
	}

}
