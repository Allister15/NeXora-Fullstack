package com.project.NexoraBackend.nexora.admin.service;

import com.project.NexoraBackend.nexora.admin.dto.AdminUserResponse;
import com.project.NexoraBackend.nexora.admin.exception.ProtectedAdminAccountException;
import com.project.NexoraBackend.nexora.admin.exception.UnauthorizedAdminAccessException;
import com.project.NexoraBackend.nexora.admin.exception.UserAlreadyBannedException;
import com.project.NexoraBackend.nexora.admin.exception.UserAlreadySuspendedException;
import com.project.NexoraBackend.nexora.admin.service.impl.AdminUserServiceImpl;
import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

	@Mock private UserRepository userRepository;
	@Mock private SecurityContextHelper securityContextHelper;
	@InjectMocks private AdminUserServiceImpl adminUserService;

	private final UUID userId = UUID.randomUUID();

	private User givenUser() {
		return new User("owner@example.com", "encoded", "Owner", "Business");
	}

	private void asAdmin() {
		when(securityContextHelper.getCurrentRole()).thenReturn(Role.ADMIN);
	}

	private void echoSave() {
		when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
	}

	@Test
	void suspend_success() {
		asAdmin();
		echoSave();
		User user = givenUser();
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));

		AdminUserResponse response = adminUserService.suspendUser(userId);

		assertTrue(response.suspended());
		assertTrue(user.isSuspended());
	}

	@Test
	void reactivate_success() {
		asAdmin();
		echoSave();
		User user = givenUser();
		user.suspend();
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));

		AdminUserResponse response = adminUserService.reactivateUser(userId);

		assertFalse(response.suspended());
	}

	@Test
	void ban_success() {
		asAdmin();
		echoSave();
		User user = givenUser();
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));

		AdminUserResponse response = adminUserService.banUser(userId);

		assertTrue(response.banned());
	}

	@Test
	void unban_success() {
		asAdmin();
		echoSave();
		User user = givenUser();
		user.ban();
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));

		AdminUserResponse response = adminUserService.unbanUser(userId);

		assertFalse(response.banned());
	}

	@Test
	void cannotSuspendTwice() {
		asAdmin();
		User user = givenUser();
		user.suspend();
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));

		assertThrows(UserAlreadySuspendedException.class, () -> adminUserService.suspendUser(userId));
		verify(userRepository, never()).save(any());
	}

	@Test
	void cannotBanTwice() {
		asAdmin();
		User user = givenUser();
		user.ban();
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));

		assertThrows(UserAlreadyBannedException.class, () -> adminUserService.banUser(userId));
		verify(userRepository, never()).save(any());
	}

	@Test
	void softDelete_marksDeletedWithoutRemoving() {
		asAdmin();
		echoSave();
		User user = givenUser();
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));

		AdminUserResponse response = adminUserService.softDeleteUser(userId);

		assertTrue(response.deleted());
		assertTrue(user.isDeleted());
		verify(userRepository, never()).delete(any());
	}

	@Test
	void cannotBanAnotherAdmin() {
		asAdmin();
		User admin = User.createAdmin("boss@nexora.com", "encoded", "Boss", "Nexora");
		when(userRepository.findById(userId)).thenReturn(Optional.of(admin));

		assertThrows(ProtectedAdminAccountException.class, () -> adminUserService.banUser(userId));
		verify(userRepository, never()).save(any());
	}

	@Test
	void userRoleDeniedAdminEndpoints() {
		when(securityContextHelper.getCurrentRole()).thenReturn(Role.USER);

		assertThrows(UnauthorizedAdminAccessException.class, () -> adminUserService.listUsers());
		verify(userRepository, never()).findAll();
	}

	@Test
	void adminRoleAllowedAdminEndpoints() {
		asAdmin();
		when(userRepository.findAll()).thenReturn(List.of());

		List<AdminUserResponse> users = adminUserService.listUsers();

		assertTrue(users.isEmpty());
	}

}
