package com.project.NexoraBackend.nexora.sales.service;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.sales.dto.SaleResponse;
import com.project.NexoraBackend.nexora.sales.service.impl.SaleServiceImpl;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.dto.CreateSaleRequest;
import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import com.project.NexoraBackend.nexora.sales.event.SaleRecordedEvent;
import com.project.NexoraBackend.nexora.sales.exception.InsufficientStockException;
import com.project.NexoraBackend.nexora.sales.mapper.SaleMapper;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import com.project.NexoraBackend.nexora.tax.service.TaxService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SaleServiceTest {

	@Mock
	private SaleTransactionRepository saleTransactionRepository;

	@Mock
	private ProductRepository productRepository;

	@Mock
	private UserRepository userRepository;

	@Mock
	private SaleMapper saleMapper;

	@Mock
	private SecurityContextHelper securityContextHelper;

	@Mock
	private ApplicationEventPublisher eventPublisher;

	@Mock
	private TaxService taxService;

	@InjectMocks
	private SaleServiceImpl saleService;

	private final UUID userId = UUID.randomUUID();
	private final UUID productId = UUID.randomUUID();

	@Test
	void recordSale_publishesEventAndCalculatesProfit() {
		User user = new User("owner@example.com", "hash", "Owner", "Business");
		Product product = new Product(
				user,
				"Widget",
				"SKU-1",
				new BigDecimal("80"),
				new BigDecimal("120"),
				10,
				2,
				"General",
				null
		);
		CreateSaleRequest request = new CreateSaleRequest(
				LocalDate.now(),
				productId,
				3,
				new BigDecimal("150")
		);

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(productRepository.findByIdAndUser_Id(productId, userId)).thenReturn(Optional.of(product));
		when(userRepository.findById(userId)).thenReturn(Optional.of(user));
		// No tax profile configured → no transaction tax is applied (unchanged behaviour).
		when(taxService.findProfile(userId)).thenReturn(Optional.<MerchantTaxProfile>empty());
		when(saleTransactionRepository.save(any(SaleTransaction.class))).thenAnswer(invocation -> invocation.getArgument(0));
		when(saleMapper.toResponse(any(SaleTransaction.class), any(BigDecimal.class))).thenReturn(
				new SaleResponse(
						UUID.randomUUID(),
						request.transactionDate(),
						productId,
						"Widget",
						"SKU-1",
						3,
						new BigDecimal("150"),
						new BigDecimal("450"),
						BigDecimal.ZERO,
						BigDecimal.ZERO,
						new BigDecimal("210"),
						Instant.now()
				)
		);

		saleService.recordSale(request);

		// With no tax profile, profit = gross revenue − cost of goods = 450 − (80 × 3) = 210.
		ArgumentCaptor<SaleTransaction> saleCaptor = ArgumentCaptor.forClass(SaleTransaction.class);
		verify(saleTransactionRepository).save(saleCaptor.capture());
		assertEquals(0, new BigDecimal("210").compareTo(saleCaptor.getValue().getProfit()));
		assertEquals(0, BigDecimal.ZERO.compareTo(saleCaptor.getValue().getTaxAmount()));

		ArgumentCaptor<SaleRecordedEvent> eventCaptor = ArgumentCaptor.forClass(SaleRecordedEvent.class);
		verify(eventPublisher).publishEvent(eventCaptor.capture());
		assertEquals(3, eventCaptor.getValue().quantity());
	}

	@Test
	void recordSale_throwsWhenQuantityExceedsStock() {
		User user = new User("owner@example.com", "hash", "Owner", "Business");
		Product product = new Product(
				user,
				"Widget",
				"SKU-1",
				new BigDecimal("80"),
				new BigDecimal("120"),
				2,
				1,
				null,
				null
		);
		CreateSaleRequest request = new CreateSaleRequest(
				LocalDate.now(),
				productId,
				5,
				new BigDecimal("150")
		);

		when(securityContextHelper.getCurrentUserId()).thenReturn(userId);
		when(productRepository.findByIdAndUser_Id(productId, userId)).thenReturn(Optional.of(product));

		assertThrows(InsufficientStockException.class, () -> saleService.recordSale(request));
		verify(saleTransactionRepository, never()).save(any());
		verify(eventPublisher, never()).publishEvent(any());
	}

}
