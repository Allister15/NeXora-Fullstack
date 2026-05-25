package com.project.NexoraBackend.nexora.leaderboard.scheduler;

import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.leaderboard.service.LeaderboardService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "leaderboard.enabled", havingValue = "true", matchIfMissing = true)
public class LeaderboardScheduler {

    private final LeaderboardService leaderboardService;

    @Scheduled(cron = "${leaderboard.cron:0 0 2 * * ?}")
    public void rebuild() {
        leaderboardService.rebuildLeaderboard();
    }

}

