package com.project.NexoraBackend.nexora.expenses.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import com.project.NexoraBackend.nexora.expenses.entity.ExpenseCategory;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpenseRequest(
		@NotBlank(message = "Title is required")
		@Size(max = 120, message = "Title must be at most 120 characters")
		String title,

		@NotNull(message = "Category is required")
		ExpenseCategory category,

		@NotNull(message = "Amount is required")
		@DecimalMin(value = "0.0001", message = "Amount must be greater than zero")
		BigDecimal amount,

		@NotNull(message = "Date is required")
		LocalDate date,

		@Size(max = 2000, message = "Description must be at most 2000 characters")
		String description
) {
}
