package com.project.NexoraBackend.nexora.shared.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import com.project.NexoraBackend.nexora.auth.config.JwtProperties;

@Configuration
@EnableConfigurationProperties(JwtProperties.class)
public class WebConfig {

}
