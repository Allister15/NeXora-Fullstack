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
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;
import java.time.LocalDate;

// One recorded sale (table "transactions"). Stores revenue and profit as snapshots
// at sale time so later price/cost changes don't rewrite history. The transaction tax
// (VAT / percentage tax) recognised under the tenant's tax profile is likewise frozen
// here. Links to the product and user via non-null foreign keys.
@Entity
@Table(name = "transactions", indexes = {
		@Index(name = "idx_transactions_user_id", columnList = "user_id")
})
@Getter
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

	// Gross (tax-inclusive) revenue snapshot.
	@Column(nullable = false, precision = 19, scale = 4)
	private BigDecimal revenue;

	// Profit snapshot, net of any transaction tax: netRevenue − cost of goods sold.
	@Column(nullable = false, precision = 19, scale = 4)
	private BigDecimal profit;

	// Frozen transaction-tax snapshots. @ColumnDefault("0") lets the columns be added to the
	// already-populated transactions table without violating the NOT NULL constraint; the app
	// always writes explicit values on new sales.
	@Column(name = "tax_amount", nullable = false, precision = 19, scale = 4)
	@ColumnDefault("0")
	private BigDecimal taxAmount = BigDecimal.ZERO;

	@Column(name = "tax_rate_applied", nullable = false, precision = 19, scale = 4)
	@ColumnDefault("0")
	private BigDecimal taxRateApplied = BigDecimal.ZERO;

	@Column(nullable = false)
	private LocalDate date;

	public SaleTransaction(User user, Product product, int quantity,
						   BigDecimal revenue, BigDecimal profit, LocalDate date) {
		this.user = user;
		this.product = product;
		this.quantity = quantity;
		this.revenue = revenue;
		this.profit = profit;
		this.date = date;
		this.taxAmount = BigDecimal.ZERO;
		this.taxRateApplied = BigDecimal.ZERO;
	}

	// Freezes the transaction-tax snapshot computed by the active TaxStrategy.
	public void applyTransactionTax(BigDecimal taxAmount, BigDecimal taxRateApplied) {
		this.taxAmount = taxAmount == null ? BigDecimal.ZERO : taxAmount;
		this.taxRateApplied = taxRateApplied == null ? BigDecimal.ZERO : taxRateApplied;
	}

	// Profit = (selling price − cost price) × quantity (before any transaction tax).
	public static BigDecimal calculateProfit(BigDecimal sellingPrice, BigDecimal costPrice, int quantity) {
		return sellingPrice.subtract(costPrice).multiply(BigDecimal.valueOf(quantity));
	}

}
