package com.project.NexoraBackend.nexora.email.service.impl;

import com.project.NexoraBackend.nexora.email.service.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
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
		try {
			MimeMessage mimeMessage = mailSender.createMimeMessage();
			// multipart=true so we can attach BOTH a plain-text alternative and the HTML part.
			MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
			helper.setFrom(from);
			helper.setTo(toEmail);
			helper.setSubject("Reset your Nexora password");
			helper.setText(buildResetPlainText(resetLink), buildResetHtml(resetLink));
			mailSender.send(mimeMessage);
		}
		catch (MessagingException e) {
			// Surface as a MailException so callers/handler treat it like any other send failure.
			throw new MailSendFailedException("Failed to build password reset email", e);
		}
	}

	@Override
	public void sendVerificationOtpEmail(String toEmail, String otp) {
		try {
			MimeMessage mimeMessage = mailSender.createMimeMessage();
			// multipart=true is required so setText(plain, html) can attach BOTH an
			// alternative plain-text part and the HTML part.
			MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
			helper.setFrom(from);
			helper.setTo(toEmail);
			helper.setSubject("Your Nexora verification code: " + otp);
			helper.setText(buildOtpPlainText(otp), buildOtpHtml(otp));
			mailSender.send(mimeMessage);
		}
		catch (MessagingException e) {
			// Surface as a MailException so callers/handler treat it like any other send failure.
			throw new MailSendFailedException("Failed to build verification email", e);
		}
	}

	@Override
	public boolean deliversToRecipient() {
		return true;
	}

	private String buildResetPlainText(String resetLink) {
		return "We received a request to reset your Nexora password.\n\n"
				+ "Use the link below (valid for 15 minutes):\n\n"
				+ resetLink + "\n\n"
				+ "If you did not request this, you can safely ignore this email.";
	}

	private String buildResetHtml(String resetLink) {
		return """
				<div style="margin:0;padding:32px;background:#0b1120;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
				  <div style="max-width:480px;margin:0 auto;background:#0f172a;border:1px solid rgba(6,182,212,0.25);border-radius:20px;padding:36px 32px;color:#e2e8f0;">
				    <div style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:24px;">
				      <span style="color:#22d3ee;">Nexora</span>
				    </div>
				    <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">Reset your password</h1>
				    <p style="margin:0 0 24px;font-size:14px;color:#94a3b8;line-height:1.6;">
				      We received a request to reset your <strong style="color:#22d3ee;">Nexora</strong> password.
				      Click the button below to choose a new one. This link is valid for
				      <strong style="color:#e2e8f0;">15 minutes</strong>.
				    </p>
				    <div style="text-align:center;margin-bottom:24px;">
				      <a href="%s" style="display:inline-block;background:#06b6d4;color:#0b1120;font-size:15px;font-weight:700;text-decoration:none;padding:14px 32px;border-radius:14px;">
				        Reset Password
				      </a>
				    </div>
				    <p style="margin:0 0 8px;font-size:12px;color:#64748b;line-height:1.6;">
				      Button not working? Copy and paste this link into your browser:
				    </p>
				    <p style="margin:0 0 24px;font-size:12px;line-height:1.6;word-break:break-all;">
				      <a href="%s" style="color:#22d3ee;">%s</a>
				    </p>
				    <hr style="border:none;border-top:1px solid rgba(148,163,184,0.15);margin:0 0 16px;" />
				    <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">
				      If you did not request a password reset, you can safely ignore this email — your password will stay the same.
				    </p>
				  </div>
				</div>
				""".formatted(resetLink, resetLink, resetLink);
	}

	private String buildOtpPlainText(String otp) {
		return "Welcome to Nexora!\n\n"
				+ "Your 6-digit verification code is: " + otp + "\n\n"
				+ "Enter it on the verification screen to activate your account. "
				+ "The code expires shortly.\n\n"
				+ "If you did not create a Nexora account, you can safely ignore this email.";
	}

	private String buildOtpHtml(String otp) {
		return """
				<div style="margin:0;padding:32px;background:#0b1120;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
				  <div style="max-width:480px;margin:0 auto;background:#0f172a;border:1px solid rgba(6,182,212,0.25);border-radius:20px;padding:36px 32px;color:#e2e8f0;">
				    <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">Verify your email</h1>
				    <p style="margin:0 0 24px;font-size:14px;color:#94a3b8;line-height:1.6;">
				      Welcome to <strong style="color:#22d3ee;">Nexora</strong>. Enter the code below to activate your account.
				    </p>
				    <div style="text-align:center;background:rgba(6,182,212,0.1);border:1px solid rgba(6,182,212,0.3);border-radius:16px;padding:20px;margin-bottom:24px;">
				      <span style="font-size:38px;font-weight:800;letter-spacing:12px;color:#22d3ee;">%s</span>
				    </div>
				    <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">
				      This code expires shortly. If you did not create a Nexora account, you can safely ignore this email.
				    </p>
				  </div>
				</div>
				""".formatted(otp);
	}

	// Small adapter so an email-build failure participates in the MailException hierarchy.
	private static final class MailSendFailedException extends MailException {
		MailSendFailedException(String msg, Throwable cause) {
			super(msg, cause);
		}
	}

}
