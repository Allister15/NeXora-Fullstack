package com.project.NexoraBackend.nexora.leaderboard.strategy;

import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Resolves a {@link LeaderboardScoringStrategy} by {@link LeaderboardScope}. Spring
 * injects every strategy bean keyed by bean name, so the registry never needs to
 * import concrete implementations — adding a new strategy means dropping a new
 * @Component class and a new enum constant; this registry stays untouched.
 */
@Component
public class LeaderboardStrategyRegistry {

	private final Map<String, LeaderboardScoringStrategy> strategiesByBeanName;

	public LeaderboardStrategyRegistry(Map<String, LeaderboardScoringStrategy> strategiesByBeanName) {
		this.strategiesByBeanName = strategiesByBeanName;
	}

	public LeaderboardScoringStrategy resolve(LeaderboardScope scope) {
		LeaderboardScoringStrategy strategy = strategiesByBeanName.get(scope.beanName());
		if (strategy == null) {
			throw new IllegalStateException(
					"No LeaderboardScoringStrategy bean registered for scope " + scope
							+ " (expected bean name: " + scope.beanName() + ")"
			);
		}
		return strategy;
	}

}
