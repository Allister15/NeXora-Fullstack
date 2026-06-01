package com.project.NexoraBackend.nexora.inventory.entity;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.shared.entity.BaseEntity;
import com.project.NexoraBackend.nexora.shared.exception.BusinessRuleException;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

// A product in a user's inventory. Owns its own rules — stock changes and pricing
// are done through behavior methods (reduceStock/increaseStock/updateDetails) that
// validate input, so the object can't be put into an invalid state via setters.
@Entity
@Table(name = "products", indexes = {
		@Index(name = "idx_products_sku", columnList = "sku"),
		@Index(name = "idx_products_user_id", columnList = "user_id")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Product extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false)
	private String sku;

	@Column(name = "cost_price", nullable = false, precision = 19, scale = 4)
	private BigDecimal costPrice;

	@Column(name = "selling_price", nullable = false, precision = 19, scale = 4)
	private BigDecimal sellingPrice;

	@Column(nullable = false)
	private int quantity;

	@Column(name = "minimum_threshold", nullable = false)
	private int minimumThreshold;

	private String category;

	@Column(length = 2000)
	private String description;

	public Product(
			User user,
			String name,
			String sku,
			BigDecimal costPrice,
			BigDecimal sellingPrice,
			int quantity,
			int minimumThreshold,
			String category,
			String description
	) {
		this.user = user;
		this.name = name;
		this.sku = sku;
		this.costPrice = costPrice;
		this.sellingPrice = sellingPrice;
		this.quantity = quantity;
		this.minimumThreshold = minimumThreshold;
		this.category = category;
		this.description = description;
	}

	// Decrease stock on a sale; rejects bad amounts and prevents overselling.
	public void reduceStock(int amount) {
		if (amount <= 0) {
			throw new BusinessRuleException("Stock reduction amount must be positive");
		}
		if (quantity < amount) {
			throw new BusinessRuleException("Insufficient stock", "INSUFFICIENT_STOCK");
		}
		quantity -= amount;
	}

	// Increase stock on a restock.
	public void increaseStock(int amount) {
		if (amount <= 0) {
			throw new BusinessRuleException("Stock increase amount must be positive");
		}
		quantity += amount;
	}

	// True when stock has dropped below the configured threshold (triggers a notification).
	public boolean isLowStock() {
		return quantity < minimumThreshold;
	}

	// Value of stock on hand = cost price × quantity (used by the dashboard).
	public BigDecimal calculateInventoryValue() {
		return costPrice.multiply(BigDecimal.valueOf(quantity));
	}

	public void updateDetails(
			String name,
			String sku,
			BigDecimal costPrice,
			BigDecimal sellingPrice,
			int quantity,
			int minimumThreshold,
			String category,
			String description
	) {
		validatePricing(costPrice, sellingPrice, quantity, minimumThreshold);
		this.name = name;
		this.sku = sku;
		this.costPrice = costPrice;
		this.sellingPrice = sellingPrice;
		this.quantity = quantity;
		this.minimumThreshold = minimumThreshold;
		this.category = category;
		this.description = description;
	}

	private static void validatePricing(
			BigDecimal costPrice,
			BigDecimal sellingPrice,
			int quantity,
			int minimumThreshold
	) {
		if (costPrice == null || costPrice.compareTo(BigDecimal.ZERO) <= 0) {
			throw new BusinessRuleException("Cost price must be greater than zero");
		}
		if (sellingPrice == null || sellingPrice.compareTo(BigDecimal.ZERO) <= 0) {
			throw new BusinessRuleException("Selling price must be greater than zero");
		}
		if (quantity < 0) {
			throw new BusinessRuleException("Quantity must be zero or greater");
		}
		if (minimumThreshold < 0) {
			throw new BusinessRuleException("Minimum threshold must be zero or greater");
		}
	}

}
