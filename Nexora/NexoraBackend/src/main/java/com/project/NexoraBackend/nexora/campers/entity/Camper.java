package com.project.NexoraBackend.nexora.campers.entity;

import com.project.NexoraBackend.nexora.shared.entity.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.EnumSet;
import java.util.HashSet;
import java.util.Set;

/**
 * One camper in a {@link Batch}. The tenant (User) is reached through
 * {@code batch.user}, so we don't double-store the user FK here — all access
 * goes through the batch and is filtered at the service layer.
 *
 * <p><b>Awards</b> are a set ({@link #awards}) so a camper can hold any
 * combination of MIP / MDP / MVP simultaneously. The legacy single-value
 * {@link #award} column is kept for backward compatibility with existing rows
 * (Hibernate {@code ddl-auto: update} would not drop it) and is always written
 * as {@link Award#NONE} on new rows — the {@link #awards} set is the source of
 * truth for the UI.
 */
@Entity
@Table(name = "campers", indexes = {
		@Index(name = "idx_campers_batch_id", columnList = "batch_id")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Camper extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "batch_id", nullable = false)
	private Batch batch;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false)
	private int age;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 16)
	private SkillLevel skillLevel;

	@Column(name = "sando_size", nullable = false, length = 8)
	private String sandoSize;

	@Column(name = "sando_color", nullable = false, length = 32)
	private String sandoColor;

	// TEXT column — base64 data URLs for downscaled thumbnails routinely run
	// 30–80 KB which would overflow any reasonable VARCHAR. Postgres TEXT is
	// unlimited and Hibernate maps it without a length restriction.
	@Column(name = "picture_url", columnDefinition = "TEXT")
	private String pictureUrl;

	/** Legacy single-award column. New code reads/writes {@link #awards} instead. */
	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 8)
	private Award award;

	/**
	 * The set of distinctions this camper currently holds. Empty = no medals.
	 * {@link Award#NONE} is never stored in this set — it only exists as a
	 * legacy sentinel for the column above.
	 */
	@ElementCollection(targetClass = Award.class, fetch = FetchType.EAGER)
	@CollectionTable(
			name = "camper_awards",
			joinColumns = @JoinColumn(name = "camper_id"),
			indexes = @Index(name = "idx_camper_awards_camper_id", columnList = "camper_id")
	)
	@Enumerated(EnumType.STRING)
	@Column(name = "award", nullable = false, length = 8)
	private Set<Award> awards = new HashSet<>();

	public Camper(
			Batch batch,
			String name,
			int age,
			SkillLevel skillLevel,
			String sandoSize,
			String sandoColor,
			String pictureUrl
	) {
		this.batch = batch;
		this.name = name;
		this.age = age;
		this.skillLevel = skillLevel;
		this.sandoSize = sandoSize;
		this.sandoColor = sandoColor;
		this.pictureUrl = pictureUrl;
		this.award = Award.NONE;
		this.awards = new HashSet<>();
	}

	public void updateProfile(
			String name,
			int age,
			SkillLevel skillLevel,
			String sandoSize,
			String sandoColor,
			String pictureUrl
	) {
		this.name = name;
		this.age = age;
		this.skillLevel = skillLevel;
		this.sandoSize = sandoSize;
		this.sandoColor = sandoColor;
		this.pictureUrl = pictureUrl;
	}

	/**
	 * Toggle a single distinction on or off. Each award is independent — a
	 * camper can hold any combination of MIP / MDP / MVP simultaneously. The
	 * sentinel {@link Award#NONE} is rejected as a no-op so it never enters
	 * the persisted set.
	 */
	public void toggleAward(Award which) {
		if (which == null || which == Award.NONE) {
			return;
		}
		if (this.awards == null) {
			this.awards = EnumSet.noneOf(Award.class);
		}
		if (!this.awards.add(which)) {
			this.awards.remove(which);
		}
	}

}
