package com.project.NexoraBackend.nexora.auth.entity;

import com.project.NexoraBackend.nexora.shared.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

@Entity
// The account entity. Holds credentials and profile, the role (USER/ADMIN), and
// moderation flags. Behavior methods below keep state changes valid and intentional
// (a "rich" domain object rather than a bag of setters). Email is uniquely indexed.
@Table(name = "users", indexes = {
		@Index(name = "idx_users_email", columnList = "email", unique = true)
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User extends BaseEntity {

	@Column(nullable = false, unique = true)
	private String email;

	@Column(nullable = false)
	@Setter(AccessLevel.PACKAGE)
	private String password;

	@Column(name = "owner_name", nullable = false)
	private String ownerName;

	@Column(name = "business_name", nullable = false)
	private String businessName;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private Role role = Role.USER;

	// Email ownership is proven via a 6-digit OTP during registration. Until then
	// the account exists but cannot log in (see isActive()). Seeded admins are
	// created already-verified.
	// @ColumnDefault("true") is purely for the schema migration: when this column is
	// added to a table that already has rows, those legacy accounts are grandfathered
	// as verified (so existing users/admins keep working). New sign-ups are inserted
	// with an explicit `false` by the app, so they still must verify via OTP.
	@Column(name = "email_verified", nullable = false)
	@ColumnDefault("true")
	private boolean emailVerified;

	@Column(nullable = false)
	private boolean suspended;

	@Column(nullable = false)
	private boolean banned;

	@Column(nullable = false)
	private boolean deleted;

	// Normal sign-up always creates a USER-role account, unverified until the OTP
	// is confirmed.
	public User(String email, String password, String ownerName, String businessName) {
		this.email = email;
		this.password = password;
		this.ownerName = ownerName;
		this.businessName = businessName;
		this.role = Role.USER;
	}

	// Static factory: the only way to create an ADMIN (used by the seeder).
	// Seeded admins skip OTP and are verified immediately so they can always log in.
	public static User createAdmin(String email, String password, String ownerName, String businessName) {
		User admin = new User(email, password, ownerName, businessName);
		admin.role = Role.ADMIN;
		admin.emailVerified = true;
		return admin;
	}

	// Moderation state transitions, called by the admin services.
	public void suspend() {
		this.suspended = true;
	}

	public void reactivate() {
		this.suspended = false;
	}

	public void ban() {
		this.banned = true;
	}

	public void unban() {
		this.banned = false;
	}

	// Soft delete — the row is kept (for history) but the account is deactivated.
	public void delete() {
		this.deleted = true;
	}

	// Store an already-encoded password (hashing happens in the service).
	public void changePassword(String encodedPassword) {
		this.password = encodedPassword;
	}

	// Marks the email address as proven (called once a registration OTP is confirmed).
	public void verifyEmail() {
		this.emailVerified = true;
	}

	// Re-point an unverified account at fresh sign-up details (used when someone
	// re-registers an email that was never verified).
	public void updateRegistrationDetails(String encodedPassword, String ownerName, String businessName) {
		this.password = encodedPassword;
		this.ownerName = ownerName;
		this.businessName = businessName;
	}

	// Can this account log in? False if suspended, banned, deleted, or its email
	// has not yet been verified via the registration OTP.
	public boolean isActive() {
		return !suspended && !banned && !deleted && emailVerified;
	}

}
