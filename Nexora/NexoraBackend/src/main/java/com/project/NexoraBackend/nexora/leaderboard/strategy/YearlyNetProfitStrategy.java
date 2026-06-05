package com.project.NexoraBackend.nexora.leaderboard.strategy;

import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Scores users by net profit (sales profit − expenses) over the current calendar
 * year. Implements {@link LeaderboardScoringStrategy} so it slots into the
 * existing scoring pipeline without any change to the orchestration logic.
 */
@Component
@RequiredArgsConstructor
public class YearlyNetProfitStrategy implements LeaderboardScoringStrategy {

	private final SaleTransactionRepository saleTransactionRepository;
	private final ExpenseRepository expenseRepository;

	@Override
	public BigDecimal calculateScore(UUID userId, LocalDate periodStart, LocalDate periodEnd) {
		BigDecimal profit = saleTransactionRepository.sumProfitByUserBetween(userId, periodStart, periodEnd);
		BigDecimal expenses = expenseRepository.sumAmountByUserBetween(userId, periodStart, periodEnd);
		return profit.subtract(expenses);
	}

	@Override
	public LocalDate periodStart(LocalDate today) {
		return today.withDayOfYear(1);
	}

	@Override
	public LocalDate periodEnd(LocalDate today) {
		return today.withDayOfYear(today.lengthOfYear());
	}

}
