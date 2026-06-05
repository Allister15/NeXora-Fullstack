package com.project.NexoraBackend.nexora.leaderboard.controller;

import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.leaderboard.dto.LeaderboardEntryResponse;
import com.project.NexoraBackend.nexora.leaderboard.service.LeaderboardService;
import com.project.NexoraBackend.nexora.leaderboard.strategy.LeaderboardScope;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import com.project.NexoraBackend.nexora.shared.exception.BusinessRuleException;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Read-only leaderboard endpoints. The rankings themselves are precomputed by a
// scheduled job; these just serve the cached entries.
@RestController
@RequestMapping("/api/v1/leaderboard")
@RequiredArgsConstructor
public class LeaderboardController {

    private final LeaderboardService leaderboardService;
    private final SecurityContextHelper securityContextHelper;

    // Top N ranked businesses (defaults to 10). When a {@code scope} is supplied,
    // the ranking is computed live for that scope (daily/monthly/yearly/overall);
    // otherwise the precomputed cron-driven cache is returned.
    @GetMapping("/top")
    public ApiResponse<List<LeaderboardEntryResponse>> top(
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(required = false) String scope
    ) {
        if (scope == null || scope.isBlank()) {
            return ApiResponse.ok(leaderboardService.getTop(limit));
        }
        LeaderboardScope resolved = LeaderboardScope.from(scope)
                .orElseThrow(() -> new BusinessRuleException("Unknown leaderboard scope: " + scope));
        return ApiResponse.ok(leaderboardService.getTopByScope(resolved, limit));
    }

    // The current user's own rank/score (or null if they're not ranked yet). The
    // optional {@code scope} switches between the cached entry and a live computation
    // under the requested ranking window.
    @GetMapping("/me")
    public ApiResponse<LeaderboardEntryResponse> me(@RequestParam(required = false) String scope) {
        var userId = securityContextHelper.getCurrentUserId();
        if (scope == null || scope.isBlank()) {
            return ApiResponse.ok(leaderboardService.getForUser(userId));
        }
        LeaderboardScope resolved = LeaderboardScope.from(scope)
                .orElseThrow(() -> new BusinessRuleException("Unknown leaderboard scope: " + scope));
        return ApiResponse.ok(leaderboardService.getForUserByScope(userId, resolved));
    }

}
