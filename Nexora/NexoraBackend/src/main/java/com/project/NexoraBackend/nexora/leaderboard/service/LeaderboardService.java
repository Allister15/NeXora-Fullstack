package com.project.NexoraBackend.nexora.leaderboard.service;

import com.project.NexoraBackend.nexora.leaderboard.dto.LeaderboardEntryResponse;

import java.util.List;
import java.util.UUID;

public interface LeaderboardService {

	List<LeaderboardEntryResponse> getTop(int limit);

	LeaderboardEntryResponse getForUser(UUID userId);

	void rebuildLeaderboard();

}
