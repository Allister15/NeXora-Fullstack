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

}
