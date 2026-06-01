package com.project.NexoraBackend.nexora.shared.dto;

// Uniform success envelope wrapping every successful API response so the
// frontend always receives the same { success, message, data } shape.
public record ApiResponse<T>(
		boolean success,
		String message,
		T data
) {

	// Success with a default "OK" message.
	public static <T> ApiResponse<T> ok(T data) {
		return new ApiResponse<>(true, "OK", data);
	}

	// Success with a custom message (e.g. "Product created").
	public static <T> ApiResponse<T> ok(String message, T data) {
		return new ApiResponse<>(true, message, data);
	}

}
