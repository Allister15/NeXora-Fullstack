package com.project.NexoraBackend.nexora.leaderboard.service.impl;

import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.leaderboard.dto.LeaderboardEntryResponse;
import com.project.NexoraBackend.nexora.leaderboard.entity.LeaderboardEntry;
import com.project.NexoraBackend.nexora.leaderboard.repository.LeaderboardEntryRepository;
import com.project.NexoraBackend.nexora.leaderboard.service.LeaderboardService;
import com.project.NexoraBackend.nexora.leaderboard.strategy.LeaderboardScope;
import com.project.NexoraBackend.nexora.leaderboard.strategy.LeaderboardScoringStrategy;
import com.project.NexoraBackend.nexora.leaderboard.strategy.LeaderboardStrategyRegistry;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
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
	// Used only by the scope-aware live-ranking methods (getTopByScope /
	// getForUserByScope). The cron-driven rebuild path above keeps using the
	// @Primary strategy injected directly, so its behavior is unchanged.
	private final LeaderboardStrategyRegistry strategyRegistry;
	// Business-zone clock — see BusinessTimeConfig. Used for every "today" the
	// scoring strategies anchor their period windows on, so daily rankings roll
	// over at user-local midnight rather than UTC midnight.
	private final Clock clock;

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
		LocalDate today = LocalDate.now(clock);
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

	// Compute the ranking live for the requested scope. Does not touch the cache table.
	@Override
	@Transactional(readOnly = true)
	public List<LeaderboardEntryResponse> getTopByScope(LeaderboardScope scope, int limit) {
		List<ScopedRanking> ranked = rankForScope(scope);
		int safeLimit = Math.max(1, limit);
		return ranked.stream()
				.limit(safeLimit)
				.map(this::toDto)
				.collect(Collectors.toList());
	}

	@Override
	@Transactional(readOnly = true)
	public LeaderboardEntryResponse getForUserByScope(UUID userId, LeaderboardScope scope) {
		return rankForScope(scope).stream()
				.filter(r -> r.user().getId().equals(userId))
				.findFirst()
				.map(this::toDto)
				.orElse(null);
	}

	private List<ScopedRanking> rankForScope(LeaderboardScope scope) {
		LeaderboardScoringStrategy strategy = strategyRegistry.resolve(scope);
		LocalDate today = LocalDate.now(clock);
		LocalDate start = strategy.periodStart(today);
		LocalDate end = strategy.periodEnd(today);

		List<ScoredUser> scored = userRepository.findAllByBannedFalseAndDeletedFalse().stream()
				.filter(user -> user.getRole() == Role.USER)
				.map(user -> new ScoredUser(user, strategy.calculateScore(user.getId(), start, end)))
				.sorted(Comparator.comparing(ScoredUser::score).reversed())
				.toList();

		List<ScopedRanking> ranked = new java.util.ArrayList<>(scored.size());
		int rank = 1;
		for (ScoredUser s : scored) {
			ranked.add(new ScopedRanking(s.user(), s.score(), rank++));
		}
		return ranked;
	}

	private LeaderboardEntryResponse toDto(ScopedRanking r) {
		return new LeaderboardEntryResponse(
				r.user().getId(),
				r.user().getId(),
				r.score(),
				r.rank(),
				resolveDisplayName(r.user())
		);
	}

	private record ScopedRanking(User user, BigDecimal score, int rank) {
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
