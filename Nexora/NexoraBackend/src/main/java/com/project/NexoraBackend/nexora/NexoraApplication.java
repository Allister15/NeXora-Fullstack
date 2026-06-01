package com.project.NexoraBackend.nexora;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

// Application entry point. @SpringBootApplication boots the Spring context
// (auto-configuration + component scanning); @EnableScheduling activates
// @Scheduled jobs such as the nightly leaderboard rebuild.
@SpringBootApplication
@EnableScheduling
public class NexoraApplication {

	// Starts Spring Boot, which launches the embedded web server and wires all beans.
	public static void main(String[] args) {
		SpringApplication.run(NexoraApplication.class, args);
	}

}
