package com.project.NexoraBackend.nexora.auth.dto;

/**
 * Response for a forgot-password request. {@code resetLink} carries the reset URL so the client can
 * surface it to the user (e.g. as a popup/notification); it is {@code null} when no active account
 * matched the email.
 */
public record ForgotPasswordResponse(
		String message,
		String resetLink
) {}
