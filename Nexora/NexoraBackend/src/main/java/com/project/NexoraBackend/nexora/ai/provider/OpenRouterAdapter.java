package com.project.NexoraBackend.nexora.ai.provider;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.project.NexoraBackend.nexora.ai.config.OpenRouterProperties;
import com.project.NexoraBackend.nexora.ai.exception.AIUnavailableException;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;

// Concrete AIProvider that talks to the OpenRouter HTTP API. Translates our
// neutral ChatRequest into OpenRouter's payload and maps any failure to a clean
// AIUnavailableException (→ 503), so the rest of the app never sees HTTP details.
@Component
public class OpenRouterAdapter implements AIProvider {

	private final OpenRouterProperties properties;
	private final RestClient restClient;

	public OpenRouterAdapter(OpenRouterProperties properties, @Lazy RestClient restClient) {
		this.properties = properties;
		this.restClient = restClient;
	}

	@Override
	public ChatResponse ask(ChatRequest request) {
		if (properties.apiKey() == null || properties.apiKey().isBlank()) {
			throw new AIUnavailableException("OpenRouter API key is not configured");
		}

		var body = new OpenRouterRequest(
				properties.model(),
				request.messages().stream()
						.map(m -> new OpenRouterMessage(m.role(), m.content()))
						.toList()
		);

		try {
			OpenRouterResponse response = restClient.post()
					.uri("/v1/chat/completions")
					.header(HttpHeaders.AUTHORIZATION, "Bearer " + properties.apiKey())
					.contentType(MediaType.APPLICATION_JSON)
					.body(body)
					.retrieve()
					.body(OpenRouterResponse.class);

			if (response == null || response.choices() == null || response.choices().isEmpty()) {
				throw new AIUnavailableException("Empty response from OpenRouter");
			}

			String content = response.choices().getFirst().message().content();
			if (content == null || content.isBlank()) {
				throw new AIUnavailableException("No assistant message returned");
			}
			return new ChatResponse(content.trim());
		}
		catch (RestClientException ex) {
			throw new AIUnavailableException("Failed to reach OpenRouter: " + ex.getMessage());
		}
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	record OpenRouterRequest(String model, List<OpenRouterMessage> messages) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	record OpenRouterMessage(String role, String content) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	record OpenRouterResponse(List<Choice> choices) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	record Choice(OpenRouterMessage message) {
	}

}
