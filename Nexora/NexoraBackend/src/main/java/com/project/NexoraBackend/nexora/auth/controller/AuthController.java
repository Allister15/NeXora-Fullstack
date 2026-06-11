package com.project.NexoraBackend.nexora.auth.controller;

import com.project.NexoraBackend.nexora.auth.dto.AuthResponse;
import com.project.NexoraBackend.nexora.auth.dto.ForgotPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.ForgotPasswordResponse;
import com.project.NexoraBackend.nexora.auth.dto.LoginRequest;
import com.project.NexoraBackend.nexora.auth.dto.RefreshTokenRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterRequest;
import com.project.NexoraBackend.nexora.auth.dto.RegisterResponse;
import com.project.NexoraBackend.nexora.auth.dto.ResendOtpRequest;
import com.project.NexoraBackend.nexora.auth.dto.ResetPasswordRequest;
import com.project.NexoraBackend.nexora.auth.dto.UserResponse;
import com.project.NexoraBackend.nexora.auth.dto.VerifyOtpRequest;
import com.project.NexoraBackend.nexora.auth.service.AuthService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// HTTP entry point for authentication. These endpoints are public (see SecurityConfig);
// the controller only validates input and delegates all logic to AuthService.
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

	private final AuthService authService;

	// Begin registration: validate the email, create an inactive account, and email a
	// 6-digit OTP. No tokens are returned until the OTP is verified (201 Created).
	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public ApiResponse<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {
		RegisterResponse response = authService.register(request);
		return ApiResponse.ok(response.message(), response);
	}

	// Confirm the registration OTP, activate the account, and issue the token pair.
	@PostMapping("/verify-otp")
	public ApiResponse<AuthResponse> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
		return ApiResponse.ok("Email verified successfully", authService.verifyOtp(request));
	}

	// Re-send a fresh registration OTP for an account still awaiting verification.
	@PostMapping("/resend-otp")
	public ApiResponse<RegisterResponse> resendOtp(@Valid @RequestBody ResendOtpRequest request) {
		RegisterResponse response = authService.resendOtp(request);
		return ApiResponse.ok(response.message(), response);
	}

	// Verify credentials and issue a fresh token pair.
	@PostMapping("/login")
	public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
		return ApiResponse.ok("Login successful", authService.login(request));
	}

	// Exchange a valid refresh token for a new token pair (rotates the refresh token).
	@PostMapping("/refresh")
	public ApiResponse<AuthResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
		return ApiResponse.ok("Token refreshed", authService.refresh(request.refreshToken()));
	}

	// Revoke the given refresh token server-side so it can't be reused.
	@PostMapping("/logout")
	public ApiResponse<Void> logout(@Valid @RequestBody RefreshTokenRequest request) {
		authService.logout(request.refreshToken());
		return ApiResponse.ok("Logout successful", null);
	}

	// Return the currently authenticated user's profile (read from the JWT principal).
	@GetMapping("/profile")
	public ApiResponse<UserResponse> profile() {
		return ApiResponse.ok(authService.getProfile());
	}

	// Start the password-reset flow: generates a reset token/link and emails it.
	@PostMapping("/forgot-password")
	public ApiResponse<ForgotPasswordResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
		ForgotPasswordResponse response = authService.forgotPassword(request);
		return ApiResponse.ok(response.message(), response);
	}

	// Complete the reset: validate the token and set the new password.
	@PostMapping("/reset-password")
	public ApiResponse<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
		authService.resetPassword(request);
		return ApiResponse.ok("Password reset successful", null);
	}

}
