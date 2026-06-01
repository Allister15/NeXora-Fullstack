package com.project.NexoraBackend.nexora.leaderboard.service.impl;

import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.leaderboard.dto.LeaderboardEntryResponse;
import com.project.NexoraBackend.nexora.leaderboard.entity.LeaderboardEntry;
import com.project.NexoraBackend.nexora.leaderboard.repository.LeaderboardEntryRepository;
import com.project.NexoraBackend.nexora.leaderboard.service.LeaderboardService;
import com.project.NexoraBackend.nexora.leaderboard.strategy.LeaderboardScoringStrategy;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

// Serves the cached leaderboard and rebuilds it. The actual scoring formula is
// pluggable via LeaderboardScoringStrategy (Strategy pattern), so the ranking
// rule can change without touching this class.
@Service
@RequiredArgsConstructor
public class LeaderboardServiceImpl implements LeaderboardService {

	private final LeaderboardEntryRepository leaderboardEntryRepository;
	private final UserRepository userRepository;
	// Injected strategy decides each user's score (daily vs monthly net profit).
	private final LeaderboardScoringStrategy scoringStrategy;

	@Override
	@Transactional(readOnly = true)
	public List<LeaderboardEntryResponse> getTop(int limit) {
		return leaderboardEntryRepository.findAllByOrderByRankAsc().stream()
				.limit(Math.max(1, limit))
				.map(this::toDto)
				.collect(Collectors.toList());
	}

	@Override
	@Transactional(readOnly = true)
	public LeaderboardEntryResponse getForUser(UUID userId) {
		return leaderboardEntryRepository.findByUser_Id(userId)
				.map(this::toDto)
				.orElse(null);
	}

	// Recompute everyone's score for the strategy's window, sort highest-first,
	// and write rank+score back into the cache table. Called by the scheduler.
	@Override
	@Transactional
	public void rebuildLeaderboard() {
		LocalDate today = LocalDate.now();
		LocalDate periodStart = scoringStrategy.periodStart(today);
		LocalDate periodEnd = scoringStrategy.periodEnd(today);

		List<ScoredUser> ranked = userRepository.findAllByBannedFalseAndDeletedFalse().stream()
				.filter(user -> user.getRole() == Role.USER)
				.map(user -> new ScoredUser(user, scoringStrategy.calculateScore(user.getId(), periodStart, periodEnd)))
				.sorted(Comparator.comparing(ScoredUser::score).reversed())
				.toList();

		int rank = 1;
		for (ScoredUser scored : ranked) {
			upsertEntry(scored.user(), scored.score(), rank++);
		}
	}

	// Update the user's existing leaderboard row, or create one if it's their first time.
	private void upsertEntry(User user, BigDecimal score, int rank) {
		leaderboardEntryRepository.findByUser_Id(user.getId()).ifPresentOrElse(
				entry -> {
					entry.updateRanking(score, rank);
					leaderboardEntryRepository.save(entry);
				},
				() -> leaderboardEntryRepository.save(new LeaderboardEntry(user, score, rank))
		);
	}

	private LeaderboardEntryResponse toDto(LeaderboardEntry entry) {
		return new LeaderboardEntryResponse(
				entry.getId(),
				entry.getUser().getId(),
				entry.getScore(),
				entry.getRank(),
				resolveDisplayName(entry.getUser())
		);
	}

	/**
	 * Prefer the business name on the leaderboard, falling back to the owner's
	 * name and finally the email so an entry always has a readable label.
	 */
	private String resolveDisplayName(User user) {
		if (user.getBusinessName() != null && !user.getBusinessName().isBlank()) {
			return user.getBusinessName();
		}
		if (user.getOwnerName() != null && !user.getOwnerName().isBlank()) {
			return user.getOwnerName();
		}
		return user.getEmail();
	}

	private record ScoredUser(User user, BigDecimal score) {
	}

}
