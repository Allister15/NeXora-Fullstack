package com.project.NexoraBackend.nexora.leaderboard.strategy;

import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

// Alternative scoring strategy: net profit over the whole month (uses the
// interface's default month-wide window). Not @Primary, so it's available but
// inactive unless chosen over DailyNetProfitStrategy.
@Component
@RequiredArgsConstructor
public class MonthlyNetProfitStrategy implements LeaderboardScoringStrategy {

	private final SaleTransactionRepository saleTransactionRepository;
	private final ExpenseRepository expenseRepository;

	// Score = total sales profit − total expenses within the period.
	@Override
	public BigDecimal calculateScore(UUID userId, LocalDate periodStart, LocalDate periodEnd) {
		BigDecimal profit = saleTransactionRepository.sumProfitByUserBetween(userId, periodStart, periodEnd);
		BigDecimal expenses = expenseRepository.sumAmountByUserBetween(userId, periodStart, periodEnd);
		return profit.subtract(expenses);
	}

}
