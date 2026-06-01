package com.project.NexoraBackend.nexora.admin.seeder;

import com.project.NexoraBackend.nexora.admin.config.AdminSeedProperties;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;

// Runs once at startup (CommandLineRunner) to create the admin accounts defined
// in config, so there's always an ADMIN to log in with. Idempotent — skips
// accounts that already exist.
@Component
@RequiredArgsConstructor
@EnableConfigurationProperties(AdminSeedProperties.class)
public class AdminSeeder implements CommandLineRunner {

	private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);
	private static final String DEFAULT_BUSINESS_NAME = "Nexora";

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final AdminSeedProperties adminSeedProperties;

	// Called automatically after the app boots; seeds each configured admin.
	@Override
	public void run(String... args) {
		List<AdminSeedProperties.Account> accounts = adminSeedProperties.accounts();
		if (accounts == null || accounts.isEmpty()) {
			return;
		}

		for (AdminSeedProperties.Account account : accounts) {
			seedAdmin(account);
		}
	}

	// Create one admin if it doesn't already exist (password is BCrypt-hashed).
	private void seedAdmin(AdminSeedProperties.Account account) {
		if (account.email() == null || account.password() == null) {
			log.warn("Skipping admin seed entry with missing email or password");
			return;
		}

		String email = account.email().trim().toLowerCase(Locale.ROOT);
		if (userRepository.existsByEmail(email)) {
			return;
		}

		User admin = User.createAdmin(
				email,
				passwordEncoder.encode(account.password()),
				account.ownerName() == null ? email : account.ownerName().trim(),
				DEFAULT_BUSINESS_NAME
		);
		userRepository.save(admin);
		log.info("Seeded admin account: {}", email);
	}

}
