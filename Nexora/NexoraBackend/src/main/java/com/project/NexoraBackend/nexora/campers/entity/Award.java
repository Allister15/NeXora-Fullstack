package com.project.NexoraBackend.nexora.campers.entity;

/**
 * A camper can carry at most one special distinction at a time. The medal that
 * renders next to their name is derived from this value:
 * <ul>
 *   <li>{@link #MIP} – bronze medal (Most Improved Player, per skill level)</li>
 *   <li>{@link #MDP} – silver medal (Most Dedicated Player)</li>
 *   <li>{@link #MVP} – gold medal (Most Valuable Player)</li>
 *   <li>{@link #NONE} – no medal rendered</li>
 * </ul>
 */
public enum Award {
	NONE,
	MIP,
	MDP,
	MVP
}
