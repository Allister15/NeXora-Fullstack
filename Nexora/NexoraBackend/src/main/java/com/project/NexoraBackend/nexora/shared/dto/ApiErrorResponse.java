package com.project.NexoraBackend.nexora.shared.dto;

import java.time.Instant;
import java.util.List;

public record ApiErrorResponse(
		Instant timestamp,
		int status,
		String error,
		String message,
		String errorCode,
		String path,
		List<FieldErrorDetail> fieldErrors
) {

	public record FieldErrorDetail(String field, String message) {
	}

}
