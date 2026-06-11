package com.project.NexoraBackend.nexora.tax.exception;

import com.project.NexoraBackend.nexora.shared.exception.NexoraException;

/**
 * Thrown when no {@code TaxStrategy} can be resolved for a tenant's configuration — indicates a
 * misconfigured profile or a missing strategy implementation.
 */
public class TaxStrategyNotFoundException extends NexoraException {

	public TaxStrategyNotFoundException(String detail) {
		super("No tax strategy is configured for: " + detail, "TAX_STRATEGY_NOT_FOUND");
	}

}
