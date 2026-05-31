package com.project.NexoraBackend.nexora.leaderboard.strategy;

import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Ranks users by the net profit (sales profit minus expenses) earned on a
 * single day. The leaderboard job runs at 02:00, so the scored window is the
 * day that just ended (yesterday) rather than the near-empty current day.
 *
 * <p>Marked {@link Primary} so it is the active scorer without modifying
 * {@link MonthlyNetProfitStrategy}, which remains available as an alternative.
 */
@Component
@Primary
@RequiredArgsConstructor
public class DailyNetProfitStrategy implements LeaderboardScoringStrategy {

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
		return today.minusDays(1);
	}

	@Override
	public LocalDate periodEnd(LocalDate today) {
		return today.minusDays(1);
	}

}
