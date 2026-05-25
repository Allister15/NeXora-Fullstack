package com.project.NexoraBackend.nexora.expenses.service;

import com.project.NexoraBackend.nexora.expenses.dto.ExpenseRequest;
import com.project.NexoraBackend.nexora.expenses.dto.ExpenseResponse;

import java.util.List;

public interface ExpenseService {

	List<ExpenseResponse> listExpenses();

	ExpenseResponse createExpense(ExpenseRequest request);

}
