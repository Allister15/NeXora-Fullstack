package com.project.NexoraBackend.nexora.ai.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "nexora.openrouter")
public record OpenRouterProperties(String apiKey, String baseUrl, String model) {
}
