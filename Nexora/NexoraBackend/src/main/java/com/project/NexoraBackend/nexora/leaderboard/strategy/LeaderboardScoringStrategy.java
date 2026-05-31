package com.project.NexoraBackend.nexora.leaderboard.strategy;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public interface LeaderboardScoringStrategy {

	BigDecimal calculateScore(UUID userId, LocalDate periodStart, LocalDate periodEnd);

	/**
	 * Start of the scoring window for the given run date. Defaults to the first
	 * day of the current month so existing month-based strategies keep their
	 * behavior; strategies with a different cadence override this.
	 */
	default LocalDate periodStart(LocalDate today) {
		return today.withDayOfMonth(1);
	}

	/**
	 * End of the scoring window for the given run date. Defaults to the last day
	 * of the current month.
	 */
	default LocalDate periodEnd(LocalDate today) {
		return today.withDayOfMonth(today.lengthOfMonth());
	}

}
