package com.project.NexoraBackend.nexora.admin.service;

import com.project.NexoraBackend.nexora.admin.dto.AdminUserResponse;

import java.util.List;
import java.util.UUID;

public interface AdminUserService {

	List<AdminUserResponse> listUsers();

	AdminUserResponse getUser(UUID userId);

	AdminUserResponse suspendUser(UUID userId);

	AdminUserResponse reactivateUser(UUID userId);

	AdminUserResponse banUser(UUID userId);

	AdminUserResponse unbanUser(UUID userId);

	AdminUserResponse softDeleteUser(UUID userId);

}
