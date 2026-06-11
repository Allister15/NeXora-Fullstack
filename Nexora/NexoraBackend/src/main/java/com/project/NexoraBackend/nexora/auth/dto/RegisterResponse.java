package com.project.NexoraBackend.nexora.auth.dto;

/**
 * Returned from registration. No tokens are issued yet — the account stays inactive until the
 * 6-digit OTP is verified. {@code devOtp} carries the code only when the active email provider does
 * not deliver to the recipient (the "log" dev provider), so local testing needs no mail server; it
 * is always {@code null} when a real SMTP server is sending the email.
 */
public record RegisterResponse(
		String email,
		String message,
		String devOtp
) { }
