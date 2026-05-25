package com.project.NexoraBackend.nexora.dashboard.service;

import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.dashboard.service.impl.DashboardServiceImpl;
import com.project.NexoraBackend.nexora.expenses.entity.Expense;
import com.project.NexoraBackend.nexora.expenses.entity.ExpenseCategory;
import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

	@Mock private SaleTransactionRepository saleRepository;
	@Mock private ExpenseRepository expenseRepository;
	@Mock private ProductRepository productRepository;
	@Mock private SecurityContextHelper securityContextHelper;
	@InjectMocks private DashboardServiceImpl dashboardService;

	@Test
	void getDashboard_aggregatesTotals() {
		UUID userId = UUID.randomUUID();
		User user = new User("a@b.com", "h", "O", "B");
		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		Product p = new Product(user, "W", "S1", new BigDecimal("10"), new BigDecimal("20"), 5, 1, null, null);
		SaleTransaction sale = new SaleTransaction(user, p, 2, new BigDecimal("200"), new BigDecimal("60"), LocalDate.of(2026, 5, 1));
		Expense exp = new Expense(user, "Rent", new BigDecimal("50"), ExpenseCategory.RENT, LocalDate.of(2026, 5, 2), null);
		when(saleRepository.findAllByUser_Id(userId)).thenReturn(List.of(sale));
		when(expenseRepository.findAllByUser_Id(userId)).thenReturn(List.of(exp));
		when(productRepository.findAllByUser_Id(userId)).thenReturn(List.of(p));

		var dash = dashboardService.getDashboard();

		assertEquals(new BigDecimal("200"), dash.summary().totalRevenue());
		assertEquals(new BigDecimal("50"), dash.summary().totalExpenses());
		assertEquals(new BigDecimal("10"), dash.summary().netIncome());
		assertEquals(new BigDecimal("50"), dash.summary().inventoryValue());
	}

}
