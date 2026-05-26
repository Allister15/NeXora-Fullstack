package com.project.NexoraBackend.nexora.ai.service;

import com.project.NexoraBackend.nexora.ai.config.AIIdentityProperties;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AIIdentityServiceTest {

	@Test
	void properties_defaultToNova_whenValuesMissing() {
		AIIdentityProperties props = new AIIdentityProperties(null, null);

		assertEquals("Nova", props.name());
		assertEquals("Business Intelligence Companion", props.role());
	}

	@Test
	void properties_fallBackToDefaults_whenValuesBlank() {
		AIIdentityProperties props = new AIIdentityProperties("   ", "");

		assertEquals("Nova", props.name());
		assertEquals("Business Intelligence Companion", props.role());
	}

	@Test
	void properties_loadConfiguredValues() {
		AIIdentityProperties props =
				new AIIdentityProperties("Nova", "Business Intelligence Companion");

		assertEquals("Nova", props.name());
		assertEquals("Business Intelligence Companion", props.role());
	}

	@Test
	void buildSystemPrompt_containsNovaIdentity() {
		AIIdentityService service =
				new AIIdentityService(new AIIdentityProperties(null, null));

		String prompt = service.buildSystemPrompt();

		assertTrue(prompt.contains("You are Nova, Nexora's official AI Business Intelligence Companion."));
		assertTrue(prompt.contains("Your name is permanently Nova."));
		assertTrue(prompt.contains("I'm Nova, Nexora's business intelligence companion."));
		assertTrue(prompt.contains("Never identify yourself as ChatGPT"));
		assertTrue(prompt.contains("your identity remains Nova"));
	}

	@Test
	void buildSystemPrompt_neverEmpty_andHonoursConfiguredName() {
		AIIdentityService service =
				new AIIdentityService(new AIIdentityProperties("Aria", "Finance Coach"));

		String prompt = service.buildSystemPrompt();

		assertFalse(prompt.isBlank());
		assertTrue(prompt.contains("You are Aria, Nexora's official AI Finance Coach."));
		assertTrue(prompt.contains("your identity remains Aria"));
		assertFalse(prompt.contains("Nova"));
	}
}
