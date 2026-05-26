package com.project.NexoraBackend.nexora.auth.entity;

import com.project.NexoraBackend.nexora.shared.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.*;

@Entity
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

	@Column(nullable = false)
	private boolean suspended;

	@Column(nullable = false)
	private boolean banned;

	@Column(nullable = false)
	private boolean deleted;

	public User(String email, String password, String ownerName, String businessName) {
		this.email = email;
		this.password = password;
		this.ownerName = ownerName;
		this.businessName = businessName;
		this.role = Role.USER;
	}

	public static User createAdmin(String email, String password, String ownerName, String businessName) {
		User admin = new User(email, password, ownerName, businessName);
		admin.role = Role.ADMIN;
		return admin;
	}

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

	public void delete() {
		this.deleted = true;
	}

	public void changePassword(String encodedPassword) {
		this.password = encodedPassword;
	}

	public boolean isActive() {
		return !suspended && !banned && !deleted;
	}

}
