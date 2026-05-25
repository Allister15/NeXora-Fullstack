package com.project.NexoraBackend.nexora.expenses.service;

import com.project.NexoraBackend.nexora.expenses.dto.ExpenseResponse;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.expenses.service.impl.ExpenseServiceImpl;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.expenses.dto.ExpenseRequest;
import com.project.NexoraBackend.nexora.expenses.entity.Expense;
import com.project.NexoraBackend.nexora.expenses.entity.ExpenseCategory;
import com.project.NexoraBackend.nexora.expenses.mapper.ExpenseMapper;
import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ExpenseServiceTest {

	@Mock
	private ExpenseRepository expenseRepository;

	@Mock
	private UserRepository userRepository;

	@Mock
	private ExpenseMapper expenseMapper;

	@Mock
	private SecurityContextHelper securityContextHelper;

	@InjectMocks
	private ExpenseServiceImpl expenseService;

	private final UUID userId = UUID.randomUUID();

	@Test
	void createExpense_savesExpenseForCurrentUser() {
		ExpenseRequest request = new ExpenseRequest(
				"Electric bill",
				ExpenseCategory.UTILITIES,
				new BigDecimal("2500"),
				LocalDate.now(),
				"March bill"
		);
		User user = new User("owner@example.com", "hash", "Owner", "Business");

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));
		when(expenseRepository.save(any(Expense.class))).thenAnswer(invocation -> invocation.getArgument(0));
		when(expenseMapper.toResponse(any(Expense.class))).thenReturn(
				new ExpenseResponse(
						UUID.randomUUID(),
						"Electric bill",
						ExpenseCategory.UTILITIES,
						new BigDecimal("2500"),
						request.date(),
						"March bill",
						Instant.now()
				)
		);

		expenseService.createExpense(request);

		verify(expenseRepository).save(any(Expense.class));
	}

}
