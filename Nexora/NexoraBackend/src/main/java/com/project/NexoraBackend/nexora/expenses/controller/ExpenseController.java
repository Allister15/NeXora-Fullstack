package com.project.NexoraBackend.nexora.expenses.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.expenses.dto.ExpenseRequest;
import com.project.NexoraBackend.nexora.expenses.dto.ExpenseResponse;
import com.project.NexoraBackend.nexora.expenses.service.ExpenseService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/expenses")
// Endpoints to list and record the current user's business expenses.
@RequiredArgsConstructor
public class ExpenseController {

	private final ExpenseService expenseService;

	// List the user's expenses (newest first).
	@GetMapping
	public ApiResponse<List<ExpenseResponse>> listExpenses() {
		return ApiResponse.ok(expenseService.listExpenses());
	}

	// Record a new expense (201).
	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ApiResponse<ExpenseResponse> createExpense(@Valid @RequestBody ExpenseRequest request) {
		return ApiResponse.ok("Expense recorded", expenseService.createExpense(request));
	}

}
