package com.project.NexoraBackend.nexora.shared.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import com.project.NexoraBackend.nexora.auth.config.JwtProperties;
import com.project.NexoraBackend.nexora.auth.config.PasswordResetProperties;

@Configuration
@EnableConfigurationProperties({JwtProperties.class, PasswordResetProperties.class})
public class WebConfig {

}
