package com.project.NexoraBackend.nexora.sales.repository;

import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface SaleTransactionRepository extends JpaRepository<SaleTransaction, UUID> {

	List<SaleTransaction> findAllByUser_Id(UUID userId);

	List<SaleTransaction> findAllByUser_IdOrderByDateDesc(UUID userId);

	boolean existsByProduct_Id(UUID productId);

	@Query("""
			select coalesce(sum(s.profit), 0)
			from SaleTransaction s
			where s.user.id = :userId and s.date between :start and :end
			""")
	BigDecimal sumProfitByUserBetween(
			@Param("userId") UUID userId,
			@Param("start") LocalDate start,
			@Param("end") LocalDate end
	);

	@Query("""
			select coalesce(sum(s.revenue), 0)
			from SaleTransaction s
			where s.user.id = :userId and s.date between :start and :end
			""")
	BigDecimal sumRevenueByUserBetween(
			@Param("userId") UUID userId,
			@Param("start") LocalDate start,
			@Param("end") LocalDate end
	);

	@Query("""
			select coalesce(sum(s.taxAmount), 0)
			from SaleTransaction s
			where s.user.id = :userId and s.date between :start and :end
			""")
	BigDecimal sumTransactionTaxByUserBetween(
			@Param("userId") UUID userId,
			@Param("start") LocalDate start,
			@Param("end") LocalDate end
	);

	/**
	 * Historical tax aggregation grouped by year + month using native PostgreSQL date extraction.
	 * Each row is {@code [year, month, grossRevenue, transactionTax, profit]}. The caller rolls these
	 * up into the monthly (current-year) and yearly series for the tax dashboard.
	 */
	@Query(value = """
			SELECT EXTRACT(YEAR FROM t.date)  AS yr,
			       EXTRACT(MONTH FROM t.date) AS mo,
			       COALESCE(SUM(t.revenue), 0)     AS gross_revenue,
			       COALESCE(SUM(t.tax_amount), 0)  AS transaction_tax,
			       COALESCE(SUM(t.profit), 0)      AS profit
			FROM transactions t
			WHERE t.user_id = :userId
			GROUP BY EXTRACT(YEAR FROM t.date), EXTRACT(MONTH FROM t.date)
			ORDER BY yr, mo
			""", nativeQuery = true)
	List<Object[]> aggregateMonthlyTax(@Param("userId") UUID userId);

}
