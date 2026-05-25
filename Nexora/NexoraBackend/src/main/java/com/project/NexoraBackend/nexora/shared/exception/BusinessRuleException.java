package com.project.NexoraBackend.nexora.shared.exception;

public class BusinessRuleException extends NexoraException {

	public BusinessRuleException(String message) {
		super(message, "BUSINESS_RULE_VIOLATION");
	}

	public BusinessRuleException(String message, String errorCode) {
		super(message, errorCode);
	}

}
