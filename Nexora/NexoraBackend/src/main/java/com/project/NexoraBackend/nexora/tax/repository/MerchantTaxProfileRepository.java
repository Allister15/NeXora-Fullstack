package com.project.NexoraBackend.nexora.tax.repository;

import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface MerchantTaxProfileRepository extends JpaRepository<MerchantTaxProfile, UUID> {

	Optional<MerchantTaxProfile> findByUser_Id(UUID userId);

}
