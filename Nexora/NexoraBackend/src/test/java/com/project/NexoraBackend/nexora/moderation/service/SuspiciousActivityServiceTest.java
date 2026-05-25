package com.project.NexoraBackend.nexora.moderation.service;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.moderation.dto.SuspicionResult;
import com.project.NexoraBackend.nexora.moderation.entity.Severity;
import com.project.NexoraBackend.nexora.moderation.repository.SuspiciousActivityLogRepository;
import com.project.NexoraBackend.nexora.moderation.service.SuspiciousActivityService;
import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SuspiciousActivityServiceTest {

	@Mock private SaleTransactionRepository saleTransactionRepository;
	@Mock private SuspiciousActivityLogRepository suspiciousActivityLogRepository;
	@InjectMocks private SuspiciousActivityService suspiciousActivityService;

	private final UUID userId = UUID.randomUUID();

	@Test
	void detectSpam_flagsImpossibleFrequency() {
		Instant sameMinute = Instant.parse("2026-05-24T10:00:30Z");
		List<SaleTransaction> sales = new ArrayList<>();
		for (int i = 0; i < 101; i++) {
			SaleTransaction sale = mock(SaleTransaction.class);
			when(sale.getCreatedAt()).thenReturn(sameMinute);
			sales.add(sale);
		}
		when(saleTransactionRepository.findAllByUser_Id(userId)).thenReturn(sales);

		SuspicionResult result = suspiciousActivityService.detectSpam(userId);

		assertTrue(result.flagged());
		assertEquals(Severity.HIGH, result.severity());
	}

	@Test
	void detectSpam_clearWhenNoSales() {
		when(saleTransactionRepository.findAllByUser_Id(userId)).thenReturn(List.of());

		assertFalse(suspiciousActivityService.detectSpam(userId).flagged());
	}

	@Test
	void detectDuplicateTransactions_flagsIdenticalSales() {
		User user = new User("owner@example.com", "p", "Owner", "Biz");
		Product product = new Product(user, "Widget", "SKU-1",
				new BigDecimal("100"), new BigDecimal("150"), 50, 5, null, null);
		LocalDate date = LocalDate.parse("2026-05-24");

		SaleTransaction first = new SaleTransaction(user, product, 2, new BigDecimal("300"), new BigDecimal("100"), date);
		SaleTransaction second = new SaleTransaction(user, product, 2, new BigDecimal("300"), new BigDecimal("100"), date);
		when(saleTransactionRepository.findAllByUser_Id(userId)).thenReturn(List.of(first, second));

		SuspicionResult result = suspiciousActivityService.detectDuplicateTransactions(userId);

		assertTrue(result.flagged());
		assertEquals(Severity.MEDIUM, result.severity());
	}

	@Test
	void detectInventoryAnomalies_flagsNonPositiveQuantity() {
		User user = new User("owner@example.com", "p", "Owner", "Biz");
		Product product = new Product(user, "Widget", "SKU-1",
				new BigDecimal("100"), new BigDecimal("150"), 50, 5, null, null);
		LocalDate date = LocalDate.parse("2026-05-24");

		SaleTransaction invalid = new SaleTransaction(user, product, 0, BigDecimal.ZERO, BigDecimal.ZERO, date);
		when(saleTransactionRepository.findAllByUser_Id(userId)).thenReturn(List.of(invalid));

		SuspicionResult result = suspiciousActivityService.detectInventoryAnomalies(userId);

		assertTrue(result.flagged());
		assertEquals(Severity.MEDIUM, result.severity());
	}

	@Test
	void detectInventoryAnomalies_clearForNormalSales() {
		User user = new User("owner@example.com", "p", "Owner", "Biz");
		Product product = new Product(user, "Widget", "SKU-1",
				new BigDecimal("100"), new BigDecimal("150"), 2, 5, null, null);
		LocalDate date = LocalDate.parse("2026-05-24");

		SaleTransaction normal = new SaleTransaction(user, product, 10, new BigDecimal("1500"), new BigDecimal("500"), date);
		when(saleTransactionRepository.findAllByUser_Id(userId)).thenReturn(List.of(normal));

		assertFalse(suspiciousActivityService.detectInventoryAnomalies(userId).flagged());
	}

}
