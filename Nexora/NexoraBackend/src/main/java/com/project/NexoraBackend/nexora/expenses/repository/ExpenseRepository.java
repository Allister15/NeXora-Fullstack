package com.project.NexoraBackend.nexora.expenses.repository;

import com.project.NexoraBackend.nexora.expenses.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface ExpenseRepository extends JpaRepository<Expense, UUID> {

	List<Expense> findAllByUser_Id(UUID userId);

	List<Expense> findAllByUser_IdOrderByDateDesc(UUID userId);

	@Query("""
			select coalesce(sum(e.amount), 0)
			from Expense e
			where e.user.id = :userId and e.date between :start and :end
			""")
	BigDecimal sumAmountByUserBetween(
			@Param("userId") UUID userId,
			@Param("start") LocalDate start,
			@Param("end") LocalDate end
	);

}
