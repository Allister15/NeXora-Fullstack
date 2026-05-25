package com.project.NexoraBackend.nexora.admin.service;

import com.project.NexoraBackend.nexora.admin.dto.SuspiciousActivityLogResponse;
import com.project.NexoraBackend.nexora.moderation.dto.SuspicionResult;

import java.util.List;
import java.util.UUID;

public interface AdminModerationService {

	List<SuspicionResult> scanUser(UUID userId);

	List<SuspiciousActivityLogResponse> getActivityLogs(UUID userId);

}
