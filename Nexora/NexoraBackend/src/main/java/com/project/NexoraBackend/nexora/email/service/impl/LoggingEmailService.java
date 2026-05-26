package com.project.NexoraBackend.nexora.email.service.impl;

import com.project.NexoraBackend.nexora.email.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Development email implementation: logs the reset link to the console instead of sending an email.
 * Replace with an SMTP-backed implementation (e.g. JavaMailSender) for production.
 */
@Service
public class LoggingEmailService implements EmailService {

	private static final Logger log = LoggerFactory.getLogger(LoggingEmailService.class);

	@Override
	public void sendPasswordResetEmail(String toEmail, String resetLink) {
		log.info("[EMAIL] Password reset for {} -> reset link: {}", toEmail, resetLink);
	}

}
