package com.project.NexoraBackend.nexora.expenses.mapper;

import com.project.NexoraBackend.nexora.expenses.dto.ExpenseResponse;
import com.project.NexoraBackend.nexora.expenses.entity.Expense;
import org.springframework.stereotype.Component;

@Component
public class ExpenseMapper {

	public ExpenseResponse toResponse(Expense expense) {
		return new ExpenseResponse(
				expense.getId(),
				expense.getTitle(),
				expense.getCategory(),
				expense.getAmount(),
				expense.getDate(),
				expense.getDescription(),
				expense.getCreatedAt()
		);
	}

}
