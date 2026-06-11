package com.project.NexoraBackend.nexora.leaderboard.service;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.leaderboard.entity.LeaderboardEntry;
import com.project.NexoraBackend.nexora.leaderboard.repository.LeaderboardEntryRepository;
import com.project.NexoraBackend.nexora.leaderboard.service.impl.LeaderboardServiceImpl;
import com.project.NexoraBackend.nexora.leaderboard.strategy.LeaderboardScoringStrategy;
import com.project.NexoraBackend.nexora.leaderboard.strategy.LeaderboardStrategyRegistry;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LeaderboardServiceTest {

	@Mock private LeaderboardEntryRepository leaderboardEntryRepository;
	@Mock private UserRepository userRepository;
	@Mock private LeaderboardScoringStrategy scoringStrategy;
	@Mock private LeaderboardStrategyRegistry strategyRegistry;

	// LeaderboardServiceImpl needs a business-zone Clock (see BusinessTimeConfig);
	// a fixed clock keeps "today" deterministic in tests. Built manually rather than
	// via @InjectMocks because the Clock is a real value, not a mock.
	private final Clock clock =
			Clock.fixed(Instant.parse("2026-01-15T00:00:00Z"), ZoneOffset.UTC);

	private LeaderboardServiceImpl leaderboardService;

	@BeforeEach
	void setUp() {
		leaderboardService = new LeaderboardServiceImpl(
				leaderboardEntryRepository,
				userRepository,
				scoringStrategy,
				strategyRegistry,
				clock
		);
	}

	@Test
	void rebuildLeaderboard_ranksEligibleUsersByScoreDescending() {
		User lower = new User("a@b.com", "p", "Owner A", "Biz A");
		User higher = new User("c@d.com", "p", "Owner B", "Biz B");

		when(userRepository.findAllByBannedFalseAndDeletedFalse()).thenReturn(List.of(lower, higher));
		when(scoringStrategy.calculateScore(any(), any(), any()))
				.thenReturn(new BigDecimal("100"), new BigDecimal("500"));
		when(leaderboardEntryRepository.findByUser_Id(any())).thenReturn(Optional.empty());

		leaderboardService.rebuildLeaderboard();

		ArgumentCaptor<LeaderboardEntry> captor = ArgumentCaptor.forClass(LeaderboardEntry.class);
		verify(leaderboardEntryRepository, times(2)).save(captor.capture());

		LeaderboardEntry rankOne = captor.getAllValues().get(0);
		assertEquals("c@d.com", rankOne.getUser().getEmail());
		assertEquals(1, rankOne.getRank());
		assertEquals(new BigDecimal("500"), rankOne.getScore());
	}

}
