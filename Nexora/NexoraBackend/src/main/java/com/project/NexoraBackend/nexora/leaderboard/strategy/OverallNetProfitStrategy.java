package com.project.NexoraBackend.nexora.leaderboard.strategy;

import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Scores users by lifetime net profit. Uses an unbounded window
 * ({@link LocalDate#MIN} → {@link LocalDate#MAX}) so any sale or expense the user
 * has ever recorded is counted, with no rewrite of the scoring pipeline.
 */
@Component
@RequiredArgsConstructor
public class OverallNetProfitStrategy implements LeaderboardScoringStrategy {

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
		return LocalDate.of(1970, 1, 1);
	}

	@Override
	public LocalDate periodEnd(LocalDate today) {
		return LocalDate.of(9999, 12, 31);
	}

}
