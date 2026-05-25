package com.project.NexoraBackend.nexora.expenses.dto;

import com.project.NexoraBackend.nexora.expenses.entity.ExpenseCategory;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ExpenseResponse(
		UUID id,
		String title,
		ExpenseCategory category,
		BigDecimal amount,
		LocalDate date,
		String description,
		Instant createdAt
) {
}
