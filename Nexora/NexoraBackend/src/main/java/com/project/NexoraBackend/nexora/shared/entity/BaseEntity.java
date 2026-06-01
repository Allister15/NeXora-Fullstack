package com.project.NexoraBackend.nexora.shared.entity;

import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

// Shared base for every entity. @MappedSuperclass means these columns are added
// to each child table rather than creating a table for BaseEntity itself. Gives
// every entity a UUID primary key and auto-managed created/updated timestamps.
@Getter
@MappedSuperclass
public abstract class BaseEntity {

	// Primary key, auto-generated as a UUID by Hibernate on insert.
	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	// Set once on insert and never updated.
	@CreationTimestamp
	@Column(nullable = false, updatable = false)
	private Instant createdAt;

	// Refreshed automatically on every update.
	@UpdateTimestamp
	@Column(nullable = false)
	private Instant updatedAt;

}
