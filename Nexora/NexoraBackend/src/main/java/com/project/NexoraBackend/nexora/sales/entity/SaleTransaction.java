package com.project.NexoraBackend.nexora.sales.entity;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.shared.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

// One recorded sale (table "transactions"). Stores revenue and profit as snapshots
// at sale time so later price/cost changes don't rewrite history. Links to the
// product and user via non-null foreign keys.
@Entity
@Table(name = "transactions", indexes = {
		@Index(name = "idx_transactions_user_id", columnList = "user_id")
})
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SaleTransaction extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "product_id", nullable = false)
	private Product product;

	@Column(nullable = false)
	private int quantity;

	@Column(nullable = false, precision = 19, scale = 4)
	private BigDecimal revenue;

	@Column(nullable = false, precision = 19, scale = 4)
	private BigDecimal profit;

	@Column(nullable = false)
	private LocalDate date;


	// Profit = (selling price − cost price) × quantity.
	public static BigDecimal calculateProfit(BigDecimal sellingPrice, BigDecimal costPrice, int quantity) {
		return sellingPrice.subtract(costPrice).multiply(BigDecimal.valueOf(quantity));
	}

}
