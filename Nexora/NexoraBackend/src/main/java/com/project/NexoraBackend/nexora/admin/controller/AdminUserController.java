package com.project.NexoraBackend.nexora.admin.controller;

import com.project.NexoraBackend.nexora.admin.dto.AdminUserResponse;
import com.project.NexoraBackend.nexora.admin.service.AdminUserService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// Admin-only user management (SecurityConfig restricts /admin/** to ADMIN).
// Lists users and moderates accounts: suspend, reactivate, ban, unban, soft-delete.
@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

	private final AdminUserService adminUserService;

	@GetMapping
	public ApiResponse<List<AdminUserResponse>> listUsers() {
		return ApiResponse.ok(adminUserService.listUsers());
	}

	@GetMapping("/{id}")
	public ApiResponse<AdminUserResponse> getUser(@PathVariable UUID id) {
		return ApiResponse.ok(adminUserService.getUser(id));
	}

	@PatchMapping("/{id}/suspend")
	public ApiResponse<AdminUserResponse> suspend(@PathVariable UUID id) {
		return ApiResponse.ok("User suspended", adminUserService.suspendUser(id));
	}

	@PatchMapping("/{id}/reactivate")
	public ApiResponse<AdminUserResponse> reactivate(@PathVariable UUID id) {
		return ApiResponse.ok("User reactivated", adminUserService.reactivateUser(id));
	}

	@PatchMapping("/{id}/ban")
	public ApiResponse<AdminUserResponse> ban(@PathVariable UUID id) {
		return ApiResponse.ok("User banned", adminUserService.banUser(id));
	}

	@PatchMapping("/{id}/unban")
	public ApiResponse<AdminUserResponse> unban(@PathVariable UUID id) {
		return ApiResponse.ok("User unbanned", adminUserService.unbanUser(id));
	}

	@DeleteMapping("/{id}")
	public ApiResponse<AdminUserResponse> softDelete(@PathVariable UUID id) {
		return ApiResponse.ok("User soft-deleted", adminUserService.softDeleteUser(id));
	}

}
