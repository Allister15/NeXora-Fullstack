package com.project.NexoraBackend.nexora.admin.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "nexora.admin-seed")
public record AdminSeedProperties(List<Account> accounts) {

	public record Account(String email, String ownerName, String password) {
	}

}
