package com.project.NexoraBackend.nexora.campers.entity;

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

/**
 * A named cohort of campers (e.g. "Batch June 2026"). Multi-tenant scoped: every
 * batch belongs to a specific {@link User} so two Core Hoops tenants can never see
 * each other's batches even if both pass the business-name gate.
 */
@Entity
@Table(name = "camper_batches", indexes = {
		@Index(name = "idx_camper_batches_user_id", columnList = "user_id")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Batch extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(nullable = false)
	private String name;

	public Batch(User user, String name) {
		this.user = user;
		this.name = name;
	}

	public void rename(String newName) {
		this.name = newName;
	}

}
