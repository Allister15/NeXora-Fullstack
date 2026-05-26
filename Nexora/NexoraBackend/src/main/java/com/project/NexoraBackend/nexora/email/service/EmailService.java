package com.project.NexoraBackend.nexora.email.service;

/**
 * Abstraction over outbound email. Today the only implementation logs the message
 * ({@code LoggingEmailService}); a real SMTP-backed implementation can be added later without
 * changing any caller.
 */
public interface EmailService {

	void sendPasswordResetEmail(String toEmail, String resetLink);

}
