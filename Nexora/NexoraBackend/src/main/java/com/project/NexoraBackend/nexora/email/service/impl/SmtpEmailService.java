package com.project.NexoraBackend.nexora.email.service.impl;

import com.project.NexoraBackend.nexora.email.service.EmailService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * SMTP email implementation, active when {@code nexora.email.provider=smtp}. Sends the reset link
 * to the recipient's inbox (works with Mailpit/MailHog locally, or any real SMTP server).
 * Since it delivers directly to the user, callers should not also expose the link
 * ({@link #deliversToRecipient()} returns {@code true}).
 */
@Service
@ConditionalOnProperty(name = "nexora.email.provider", havingValue = "smtp")
public class SmtpEmailService implements EmailService {

	private final JavaMailSender mailSender;
	private final String from;

	public SmtpEmailService(JavaMailSender mailSender, @Value("${nexora.email.from}") String from) {
		this.mailSender = mailSender;
		this.from = from;
	}

	@Override
	public void sendPasswordResetEmail(String toEmail, String resetLink) {
		SimpleMailMessage message = new SimpleMailMessage();
		message.setFrom(from);
		message.setTo(toEmail);
		message.setSubject("Reset your Nexora password");
		message.setText(
				"We received a request to reset your Nexora password.\n\n"
						+ "Use the link below (valid for 15 minutes):\n\n"
						+ resetLink + "\n\n"
						+ "If you did not request this, you can safely ignore this email."
		);
		mailSender.send(message);
	}

	@Override
	public boolean deliversToRecipient() {
		return true;
	}

}
