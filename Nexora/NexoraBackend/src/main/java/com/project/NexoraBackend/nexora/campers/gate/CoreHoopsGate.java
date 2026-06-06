package com.project.NexoraBackend.nexora.campers.gate;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.shared.exception.BusinessRuleException;
import org.springframework.stereotype.Component;

/**
 * Server-side enforcement of the Campers feature's tenant gate. The frontend
 * hides the UI when the active business is not "Core Hoops", but a hostile
 * client could still call the endpoints directly — this guard makes sure the
 * service layer rejects the request before any data is read or written.
 *
 * <p>Match is case-insensitive and trimmed, mirroring the frontend rule
 * ({@code "Core Hoops" / "core hoops" / "CORE HOOPS"} all qualify).
 */
@Component
public class CoreHoopsGate {

	private static final String CORE_HOOPS = "core hoops";

	/** Throws {@link BusinessRuleException} unless {@code user} belongs to a Core Hoops tenant. */
	public void assertAccess(User user) {
		if (!isCoreHoops(user)) {
			throw new BusinessRuleException(
					"Campers is only available to Core Hoops tenants.",
					"CAMPERS_TENANT_FORBIDDEN"
			);
		}
	}

	public boolean isCoreHoops(User user) {
		if (user == null) return false;
		String name = user.getBusinessName();
		if (name == null) return false;
		return CORE_HOOPS.equals(name.trim().toLowerCase());
	}

}
