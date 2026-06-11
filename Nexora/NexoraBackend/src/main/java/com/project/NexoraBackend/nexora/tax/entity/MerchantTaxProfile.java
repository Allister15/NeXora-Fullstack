package com.project.NexoraBackend.nexora.tax.entity;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.shared.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * One tenant's saved tax configuration — the single source of truth the {@code TaxStrategyFactory}
 * uses to resolve which {@code TaxStrategy} applies. One profile per {@link User}.
 */
@Entity
@Table(name = "merchant_tax_profiles", indexes = {
		@Index(name = "idx_merchant_tax_profile_user", columnList = "user_id", unique = true)
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MerchantTaxProfile extends BaseEntity {

	@OneToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false, unique = true)
	private User user;

	@Enumerated(EnumType.STRING)
	@Column(name = "entity_type", nullable = false, length = 20)
	private EntityType entityType;

	@Enumerated(EnumType.STRING)
	@Column(name = "tax_regime", nullable = false, length = 24)
	private TaxRegime taxRegime;

	@Column(name = "vat_registered", nullable = false)
	private boolean vatRegistered;

	// Total assets — used to pick the 20% vs. 25% corporate income-tax rate.
	@Column(name = "asset_value", nullable = false, precision = 19, scale = 4)
	private BigDecimal assetValue = BigDecimal.ZERO;

	public MerchantTaxProfile(User user, EntityType entityType, TaxRegime taxRegime,
							  boolean vatRegistered, BigDecimal assetValue) {
		this.user = user;
		this.entityType = entityType;
		this.taxRegime = taxRegime;
		this.vatRegistered = vatRegistered;
		this.assetValue = assetValue == null ? BigDecimal.ZERO : assetValue;
	}

	/** Mutates the saved configuration (called by the settings panel). */
	public void update(EntityType entityType, TaxRegime taxRegime, boolean vatRegistered, BigDecimal assetValue) {
		this.entityType = entityType;
		this.taxRegime = taxRegime;
		this.vatRegistered = vatRegistered;
		this.assetValue = assetValue == null ? BigDecimal.ZERO : assetValue;
	}

	/**
	 * A VAT regime always implies VAT registration; otherwise honour the stored flag (which is what
	 * a corporation toggles independently of its income-tax treatment).
	 */
	public boolean isEffectivelyVatRegistered() {
		return taxRegime == TaxRegime.VAT_12 || vatRegistered;
	}

}
