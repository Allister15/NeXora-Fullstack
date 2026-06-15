package com.project.NexoraBackend.nexora.shared.handler;

import com.project.NexoraBackend.nexora.shared.dto.ApiErrorResponse;
import com.project.NexoraBackend.nexora.shared.exception.NexoraException;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.List;

// Centralized error handling for every controller. @RestControllerAdvice catches
// exceptions thrown anywhere in the request and converts them into a consistent
// ApiErrorResponse body with the right HTTP status, so controllers never try/catch.
@RestControllerAdvice
public class GlobalExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	// Handles all domain exceptions (the NexoraException hierarchy); maps the
	// exception's errorCode to an HTTP status via resolveStatus().
	@ExceptionHandler(NexoraException.class)
	public ResponseEntity<ApiErrorResponse> handleNexoraException(
			NexoraException ex,
			HttpServletRequest request
	) {
		HttpStatus status = resolveStatus(ex);
		return ResponseEntity.status(status).body(buildError(status, ex.getMessage(), ex.getErrorCode(), request, null));
	}

	// Triggered when @Valid request-body validation fails; returns 400 with the
	// list of field-level errors.
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiErrorResponse> handleValidation(
			MethodArgumentNotValidException ex,
			HttpServletRequest request
	) {
		List<ApiErrorResponse.FieldErrorDetail> fieldErrors = ex.getBindingResult()
				.getFieldErrors()
				.stream()
				.map(this::toFieldError)
				.toList();

		return ResponseEntity.badRequest().body(
				buildError(HttpStatus.BAD_REQUEST, "Validation failed", "VALIDATION_ERROR", request, fieldErrors)
		);
	}

	@ExceptionHandler(BadCredentialsException.class)
	public ResponseEntity<ApiErrorResponse> handleBadCredentials(
			BadCredentialsException ex,
			HttpServletRequest request
	) {
		// Spring's default message is the terse "Bad credentials"; surface a clearer,
		// user-facing reason instead. Kept deliberately generic so it never reveals
		// whether it was the email or the password that was wrong.
		return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
				buildError(HttpStatus.UNAUTHORIZED, "Invalid email or password", "INVALID_CREDENTIALS", request, null)
		);
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ApiErrorResponse> handleUnreadableBody(
			HttpMessageNotReadableException ex,
			HttpServletRequest request
	) {
		return ResponseEntity.badRequest().body(
				buildError(HttpStatus.BAD_REQUEST, "Malformed or missing request body", "MALFORMED_REQUEST", request, null)
		);
	}

	// The OTP / reset email couldn't be sent (SMTP unreachable, bad credentials, etc.).
	// Surface a clear 502 with the real cause logged, instead of an opaque 500.
	@ExceptionHandler(org.springframework.mail.MailException.class)
	public ResponseEntity<ApiErrorResponse> handleMailException(
			org.springframework.mail.MailException ex,
			HttpServletRequest request
	) {
		log.error("Email delivery failed on {} {}", request.getMethod(), request.getRequestURI(), ex);
		return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(
				buildError(HttpStatus.BAD_GATEWAY,
						"We couldn't send the verification email right now. Please try again shortly.",
						"EMAIL_DELIVERY_FAILED", request, null)
		);
	}

	// Safety net for anything unanticipated: logs the stack trace and returns a
	// generic 500 (without leaking internal details to the client).
	@ExceptionHandler(Exception.class)
	public ResponseEntity<ApiErrorResponse> handleUnexpected(Exception ex, HttpServletRequest request) {
		log.error("Unhandled exception on {} {}", request.getMethod(), request.getRequestURI(), ex);
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
				buildError(HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred", "INTERNAL_ERROR", request, null)
		);
	}

	// Maps each domain error code to the HTTP status it should produce. Adding a
	// new error code here is how new exception types get their status (Open/Closed).
	private HttpStatus resolveStatus(NexoraException ex) {
		return switch (ex.getErrorCode()) {
			case "RESOURCE_NOT_FOUND", "PRODUCT_NOT_FOUND" -> HttpStatus.NOT_FOUND;
			case "EMAIL_ALREADY_EXISTS", "DUPLICATE_SKU", "PRODUCT_IN_USE", "USER_ALREADY_SUSPENDED", "USER_ALREADY_BANNED" ->
					HttpStatus.CONFLICT;
			case "UNAUTHORIZED", "INVALID_CREDENTIALS", "INVALID_TOKEN", "INVALID_REFRESH_TOKEN" ->
					HttpStatus.UNAUTHORIZED;
			case "AI_UNAVAILABLE" -> HttpStatus.SERVICE_UNAVAILABLE;
			case "FORBIDDEN", "EMAIL_NOT_VERIFIED" -> HttpStatus.FORBIDDEN;
			case "VALIDATION_ERROR", "BUSINESS_RULE_VIOLATION", "INSUFFICIENT_STOCK", "INVALID_RESET_TOKEN",
					"INVALID_OTP", "INVALID_EMAIL_DOMAIN" ->
					HttpStatus.BAD_REQUEST;
			default -> HttpStatus.BAD_REQUEST;
		};
	}

	private ApiErrorResponse.FieldErrorDetail toFieldError(FieldError fieldError) {
		return new ApiErrorResponse.FieldErrorDetail(
				fieldError.getField(),
				fieldError.getDefaultMessage()
		);
	}

	private ApiErrorResponse buildError(
			HttpStatus status,
			String message,
			String errorCode,
			HttpServletRequest request,
			List<ApiErrorResponse.FieldErrorDetail> fieldErrors
	) {
		return new ApiErrorResponse(
				Instant.now(),
				status.value(),
				status.getReasonPhrase(),
				message,
				errorCode,
				request.getRequestURI(),
				fieldErrors
		);
	}

}
