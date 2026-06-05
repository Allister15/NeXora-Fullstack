package com.project.NexoraBackend.nexora.leaderboard.strategy;

import java.util.Arrays;
import java.util.Optional;

/**
 * The leaderboard's selectable ranking windows. Each value maps to the Spring
 * bean name of a {@link LeaderboardScoringStrategy} implementation, which keeps
 * the registry resolution declarative — adding a scope means adding one enum
 * constant and one strategy bean; no other code changes.
 */
public enum LeaderboardScope {

	DAILY("dailyNetProfitStrategy"),
	MONTHLY("monthlyNetProfitStrategy"),
	YEARLY("yearlyNetProfitStrategy"),
	OVERALL("overallNetProfitStrategy");

	private final String beanName;

	LeaderboardScope(String beanName) {
		this.beanName = beanName;
	}

	public String beanName() {
		return beanName;
	}

	public static Optional<LeaderboardScope> from(String value) {
		if (value == null || value.isBlank()) {
			return Optional.empty();
		}
		return Arrays.stream(values())
				.filter(s -> s.name().equalsIgnoreCase(value))
				.findFirst();
	}

}
