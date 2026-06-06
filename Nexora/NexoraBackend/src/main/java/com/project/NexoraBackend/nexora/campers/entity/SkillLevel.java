package com.project.NexoraBackend.nexora.campers.entity;

/**
 * Camper skill bucket. Display ordering in the UI is fixed: ADVANCED first,
 * INTERMEDIATE second, BEGINNER third — declared here as the canonical order
 * so backend and frontend agree on a single source of truth.
 */
public enum SkillLevel {
	ADVANCED,
	INTERMEDIATE,
	BEGINNER
}
