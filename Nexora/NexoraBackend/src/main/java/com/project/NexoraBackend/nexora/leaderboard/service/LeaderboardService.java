package com.project.NexoraBackend.nexora.leaderboard.service;

import com.project.NexoraBackend.nexora.leaderboard.dto.LeaderboardEntryResponse;
import com.project.NexoraBackend.nexora.leaderboard.strategy.LeaderboardScope;

import java.util.List;
import java.util.UUID;

public interface LeaderboardService {

	List<LeaderboardEntryResponse> getTop(int limit);

	LeaderboardEntryResponse getForUser(UUID userId);

	void rebuildLeaderboard();

	/**
	 * Compute the leaderboard live for the requested scope. Unlike {@link #getTop(int)},
	 * which reads precomputed rows written by the cron job, this method ranks users
	 * on the fly using the strategy registered for {@code scope}.
	 */
	List<LeaderboardEntryResponse> getTopByScope(LeaderboardScope scope, int limit);

	/**
	 * The current user's live rank under the requested scope, or {@code null} if the
	 * user is not eligible for ranking (banned/deleted/non-USER role).
	 */
	LeaderboardEntryResponse getForUserByScope(UUID userId, LeaderboardScope scope);

}
