package com.project.NexoraBackend.nexora.email.service.impl;

import com.project.NexoraBackend.nexora.email.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

/**
 * Default email implementation: logs the reset link to the console instead of sending an email.
 * Active unless {@code nexora.email.provider=smtp}. Because the user cannot see server logs, callers
 * must still surface the link themselves ({@link #deliversToRecipient()} returns {@code false}).
 */
@Service
@ConditionalOnProperty(name = "nexora.email.provider", havingValue = "log", matchIfMissing = true)
public class LoggingEmailService implements EmailService {

	private static final Logger log = LoggerFactory.getLogger(LoggingEmailService.class);

	@Override
	public void sendPasswordResetEmail(String toEmail, String resetLink) {
		log.info("[EMAIL] Password reset for {} -> reset link: {}", toEmail, resetLink);
	}

	@Override
	public void sendVerificationOtpEmail(String toEmail, String otp) {
		log.info("[EMAIL] Registration OTP for {} -> code: {}", toEmail, otp);
	}

	@Override
	public boolean deliversToRecipient() {
		return false;
	}

}
