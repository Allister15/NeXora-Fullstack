package com.project.NexoraBackend.nexora.leaderboard.strategy;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public interface LeaderboardScoringStrategy {

	BigDecimal calculateScore(UUID userId, LocalDate periodStart, LocalDate periodEnd);

}
