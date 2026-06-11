package com.project.NexoraBackend.nexora.auth.service;

import com.project.NexoraBackend.nexora.auth.dto.AuthResponse;
import com.project.NexoraBackend.nexora.auth.dto.ForgotPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.ForgotPasswordResponse;
import com.project.NexoraBackend.nexora.auth.dto.LoginRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterResponse;
import com.project.NexoraBackend.nexora.auth.dto.ResendOtpRequest;
import com.project.NexoraBackend.nexora.auth.dto.ResetPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.UserResponse;
import com.project.NexoraBackend.nexora.auth.dto.VerifyOtpRequest;

public interface AuthService {

	// Creates an inactive account and emails a 6-digit OTP — no tokens until verified.
	RegisterResponse register(RegisterRequest request);

	// Confirms the registration OTP, activates the account, and issues tokens.
	AuthResponse verifyOtp(VerifyOtpRequest request);

	// Re-issues and re-sends a fresh OTP for an existing unverified account.
	RegisterResponse resendOtp(ResendOtpRequest request);

	AuthResponse login(LoginRequest request);

	AuthResponse refresh(String refreshTokenValue);

	void logout(String refreshTokenValue);

	UserResponse getProfile();

	ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request);

	void resetPassword(ResetPasswordRequest request);

}
