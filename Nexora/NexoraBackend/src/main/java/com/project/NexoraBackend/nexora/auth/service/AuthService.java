package com.project.NexoraBackend.nexora.auth.service;

import com.project.NexoraBackend.nexora.auth.dto.AuthResponse;
import com.project.NexoraBackend.nexora.auth.dto.LoginRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterRequest;
import com.project.NexoraBackend.nexora.auth.dto.UserResponse;

public interface AuthService {

	AuthResponse register(RegisterRequest request);

	AuthResponse login(LoginRequest request);

	AuthResponse refresh(String refreshTokenValue);

	void logout(String refreshTokenValue);

	UserResponse getProfile();

}
