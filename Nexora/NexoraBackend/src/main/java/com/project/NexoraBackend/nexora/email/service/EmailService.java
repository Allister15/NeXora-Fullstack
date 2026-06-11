package com.project.NexoraBackend.nexora.email.service;

/**
 * Abstraction over outbound email. Today the only implementation logs the message
 * ({@code LoggingEmailService}); a real SMTP-backed implementation can be added later without
 * changing any caller.
 */
public interface EmailService {

	void sendPasswordResetEmail(String toEmail, String resetLink);

	/**
	 * Sends the 6-digit registration verification code to the recipient.
	 */
	void sendVerificationOtpEmail(String toEmail, String otp);

	/**
	 * @return {@code true} if this implementation actually delivers the message to the recipient
	 *         (e.g. via SMTP), meaning callers should NOT also surface the reset link themselves;
	 *         {@code false} for implementations that only log it, where the caller must surface it.
	 */
	boolean deliversToRecipient();

}
