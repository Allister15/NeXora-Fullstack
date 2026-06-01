package com.project.NexoraBackend.nexora.admin.service.impl;

import com.project.NexoraBackend.nexora.admin.dto.AdminUserResponse;
import com.project.NexoraBackend.nexora.admin.exception.ProtectedAdminAccountException;
import com.project.NexoraBackend.nexora.admin.exception.UnauthorizedAdminAccessException;
import com.project.NexoraBackend.nexora.admin.exception.UserAlreadyBannedException;
import com.project.NexoraBackend.nexora.admin.exception.UserAlreadySuspendedException;
import com.project.NexoraBackend.nexora.admin.exception.UserNotBannedException;
import com.project.NexoraBackend.nexora.admin.exception.UserNotSuspendedException;
import com.project.NexoraBackend.nexora.admin.service.AdminUserService;
import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

// Admin user-management logic. Every method re-checks the caller is an ADMIN
// (defense in depth on top of SecurityConfig) and protects ADMIN accounts from
// being suspended/banned/deleted. State changes use the User entity's methods.
@Service
@RequiredArgsConstructor
public class AdminUserServiceImpl implements AdminUserService {

	private final UserRepository userRepository;
	private final SecurityContextHelper securityContextHelper;

	@Override
	@Transactional(readOnly = true)
	public List<AdminUserResponse> listUsers() {
		requireAdmin();
		return userRepository.findAll().stream()
				.map(this::toResponse)
				.toList();
	}

	@Override
	@Transactional(readOnly = true)
	public AdminUserResponse getUser(UUID userId) {
		requireAdmin();
		return toResponse(findUser(userId));
	}

	@Override
	@Transactional
	public AdminUserResponse suspendUser(UUID userId) {
		requireAdmin();
		User user = findUser(userId);
		protectAdminAccount(user);
		if (user.isSuspended()) {
			throw new UserAlreadySuspendedException(userId);
		}
		user.suspend();
		return toResponse(userRepository.save(user));
	}

	@Override
	@Transactional
	public AdminUserResponse reactivateUser(UUID userId) {
		requireAdmin();
		User user = findUser(userId);
		if (!user.isSuspended()) {
			throw new UserNotSuspendedException(userId);
		}
		user.reactivate();
		return toResponse(userRepository.save(user));
	}

	@Override
	@Transactional
	public AdminUserResponse banUser(UUID userId) {
		requireAdmin();
		User user = findUser(userId);
		protectAdminAccount(user);
		if (user.isBanned()) {
			throw new UserAlreadyBannedException(userId);
		}
		user.ban();
		return toResponse(userRepository.save(user));
	}

	@Override
	@Transactional
	public AdminUserResponse unbanUser(UUID userId) {
		requireAdmin();
		User user = findUser(userId);
		if (!user.isBanned()) {
			throw new UserNotBannedException(userId);
		}
		user.unban();
		return toResponse(userRepository.save(user));
	}

	@Override
	@Transactional
	public AdminUserResponse softDeleteUser(UUID userId) {
		requireAdmin();
		User user = findUser(userId);
		protectAdminAccount(user);
		user.delete();
		return toResponse(userRepository.save(user));
	}

	// Reject the call unless the current user is an ADMIN.
	private void requireAdmin() {
		if (securityContextHelper.getCurrentRole() != Role.ADMIN) {
			throw new UnauthorizedAdminAccessException();
		}
	}

	// Prevent destructive actions (suspend/ban/delete) against other admin accounts.
	private void protectAdminAccount(User user) {
		if (user.getRole() == Role.ADMIN) {
			throw new ProtectedAdminAccountException();
		}
	}

	private User findUser(UUID userId) {
		return userRepository.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", userId.toString()));
	}

	private AdminUserResponse toResponse(User user) {
		return new AdminUserResponse(
				user.getId(),
				user.getEmail(),
				user.getOwnerName(),
				user.getBusinessName(),
				user.getRole(),
				user.isSuspended(),
				user.isBanned(),
				user.isDeleted(),
				user.getCreatedAt()
		);
	}

}
