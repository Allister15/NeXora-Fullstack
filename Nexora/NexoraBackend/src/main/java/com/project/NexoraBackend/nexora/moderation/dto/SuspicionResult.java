package com.project.NexoraBackend.nexora.moderation.dto;

import com.project.NexoraBackend.nexora.moderation.entity.Severity;

public record SuspicionResult(
		boolean flagged,
		Severity severity,
		String reason
) {

	public static SuspicionResult clear() {
		return new SuspicionResult(false, null, null);
	}

	public static SuspicionResult flag(Severity severity, String reason) {
		return new SuspicionResult(true, severity, reason);
	}

}
