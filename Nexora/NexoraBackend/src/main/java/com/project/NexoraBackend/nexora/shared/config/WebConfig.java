package com.project.NexoraBackend.nexora.shared.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import com.project.NexoraBackend.nexora.auth.config.EmailVerificationProperties;
import com.project.NexoraBackend.nexora.auth.config.JwtProperties;
import com.project.NexoraBackend.nexora.auth.config.PasswordResetProperties;
import com.project.NexoraBackend.nexora.email.config.EmailValidationProperties;
import com.project.NexoraBackend.nexora.tax.config.TaxConfigProperties;

@Configuration
@EnableConfigurationProperties({
		JwtProperties.class,
		PasswordResetProperties.class,
		EmailVerificationProperties.class,
		EmailValidationProperties.class,
		TaxConfigProperties.class
})
public class WebConfig {

}
