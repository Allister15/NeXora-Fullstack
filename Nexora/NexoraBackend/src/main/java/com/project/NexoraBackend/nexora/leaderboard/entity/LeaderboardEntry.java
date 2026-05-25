package com.project.NexoraBackend.nexora.leaderboard.entity;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.shared.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "leaderboard_entries", indexes = {
		@Index(name = "idx_leaderboard_user_id", columnList = "user_id", unique = true)
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LeaderboardEntry extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false, unique = true)
	private User user;

	@Column(nullable = false, precision = 19, scale = 4)
	private BigDecimal score;

	@Column(nullable = false)
	private int rank;

	public LeaderboardEntry(User user, BigDecimal score, int rank) {
		this.user = user;
		this.score = score;
		this.rank = rank;
	}

	public void updateRanking(BigDecimal score, int rank) {
		this.score = score;
		this.rank = rank;
	}

}
