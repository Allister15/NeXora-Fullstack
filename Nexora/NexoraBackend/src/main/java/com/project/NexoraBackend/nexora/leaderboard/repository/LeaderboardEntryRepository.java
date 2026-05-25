package com.project.NexoraBackend.nexora.leaderboard.repository;

import com.project.NexoraBackend.nexora.leaderboard.entity.LeaderboardEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface LeaderboardEntryRepository extends JpaRepository<LeaderboardEntry, UUID> {

	List<LeaderboardEntry> findAllByOrderByRankAsc();

	java.util.Optional<LeaderboardEntry> findByUser_Id(UUID userId);

}
