package com.project.NexoraBackend.nexora.leaderboard.controller;

import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.leaderboard.dto.LeaderboardEntryResponse;
import com.project.NexoraBackend.nexora.leaderboard.service.LeaderboardService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/leaderboard")
@RequiredArgsConstructor
public class LeaderboardController {

    private final LeaderboardService leaderboardService;
    private final SecurityContextHelper securityContextHelper;

    @GetMapping("/top")
    public ApiResponse<List<LeaderboardEntryResponse>> top(@RequestParam(defaultValue = "10") int limit) {
        return ApiResponse.ok(leaderboardService.getTop(limit));
    }

    @GetMapping("/me")
    public ApiResponse<LeaderboardEntryResponse> me() {
        var userId = securityContextHelper.getCurrentUserId();
        var entry = leaderboardService.getForUser(userId);
        return ApiResponse.ok(entry);
    }

}

