package com.project.NexoraBackend.nexora.leaderboard.scheduler;

import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.leaderboard.service.LeaderboardService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

// Runs the leaderboard rebuild on a schedule. @ConditionalOnProperty lets it be
// turned off via config (leaderboard.enabled=false), e.g. in tests.
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "leaderboard.enabled", havingValue = "true", matchIfMissing = true)
public class LeaderboardScheduler {

    private final LeaderboardService leaderboardService;

    // Fires on the configured cron (default 02:00 daily) and recomputes the rankings.
    @Scheduled(cron = "${leaderboard.cron:0 0 2 * * ?}")
    public void rebuild() {
        leaderboardService.rebuildLeaderboard();
    }

}

