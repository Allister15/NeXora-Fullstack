package com.project.NexoraBackend.nexora.leaderboard.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record LeaderboardEntryResponse(
        UUID id,
        UUID userId,
        BigDecimal score,
        int rank,
        String displayName
) {

}

