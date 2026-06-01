package com.project.NexoraBackend.nexora.expenses.service.impl;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.expenses.dto.ExpenseRequest;
import com.project.NexoraBackend.nexora.expenses.dto.ExpenseResponse;
import com.project.NexoraBackend.nexora.expenses.entity.Expense;
import com.project.NexoraBackend.nexora.expenses.mapper.ExpenseMapper;
import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import com.project.NexoraBackend.nexora.expenses.service.ExpenseService;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

// Expense logic: list and create expenses, always scoped to the current user.
@Service
@RequiredArgsConstructor
public class ExpenseServiceImpl implements ExpenseService {

	private final ExpenseRepository expenseRepository;
	private final UserRepository userRepository;
	private final ExpenseMapper expenseMapper;
	private final SecurityContextHelper securityContextHelper;

	@Override
	@Transactional(readOnly = true)
	public List<ExpenseResponse> listExpenses() {
		UUID userId = securityContextHelper.getCurrentUserId();
		return expenseRepository.findAllByUser_IdOrderByDateDesc(userId).stream()
				.map(expenseMapper::toResponse)
				.toList();
	}

	@Override
	@Transactional
	public ExpenseResponse createExpense(ExpenseRequest request) {
		UUID userId = securityContextHelper.getCurrentUserId();
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", userId.toString()));

		Expense expense = new Expense(
				user,
				request.title().trim(),
				request.amount(),
				request.category(),
				request.date(),
				trimToNull(request.description())
		);

		return expenseMapper.toResponse(expenseRepository.save(expense));
	}

	private String trimToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}

}
