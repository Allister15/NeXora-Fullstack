package com.project.NexoraBackend.nexora.sales.service.impl;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.exception.ProductNotFoundException;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.dto.CreateSaleRequest;
import com.project.NexoraBackend.nexora.sales.dto.SaleResponse;
import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import com.project.NexoraBackend.nexora.sales.event.SaleRecordedEvent;
import com.project.NexoraBackend.nexora.sales.exception.InsufficientStockException;
import com.project.NexoraBackend.nexora.sales.mapper.SaleMapper;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import com.project.NexoraBackend.nexora.sales.service.SaleService;
import com.project.NexoraBackend.nexora.shared.exception.ResourceNotFoundException;
import com.project.NexoraBackend.nexora.tax.dto.TransactionTaxResult;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import com.project.NexoraBackend.nexora.tax.service.TaxService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

// Records sales and computes their revenue/profit. After saving, it publishes a
// SaleRecordedEvent so inventory and notifications can react independently.
@Service
@RequiredArgsConstructor
public class SaleServiceImpl implements SaleService {

	private final SaleTransactionRepository saleTransactionRepository;
	private final ProductRepository productRepository;
	private final UserRepository userRepository;
	private final SaleMapper saleMapper;
	private final SecurityContextHelper securityContextHelper;
	private final ApplicationEventPublisher eventPublisher;
	private final TaxService taxService;

	@Override
	@Transactional(readOnly = true)
	public List<SaleResponse> listSales() {
		UUID userId = securityContextHelper.getCurrentUserId();
		return saleTransactionRepository.findAllByUser_IdOrderByDateDesc(userId).stream()
				.map(sale -> saleMapper.toResponse(sale, unitSellingPrice(sale)))
				.toList();
	}

	// Validate the product/stock, compute revenue & profit, persist the sale, then
	// publish the event that drives stock reduction and low-stock notifications.
	@Override
	@Transactional
	public SaleResponse recordSale(CreateSaleRequest request) {
		UUID userId = securityContextHelper.getCurrentUserId();
		Product product = productRepository.findByIdAndUser_Id(request.productId(), userId)
				.orElseThrow(() -> new ProductNotFoundException(request.productId()));

		if (request.quantity() > product.getQuantity()) {
			throw new InsufficientStockException();
		}

		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User", userId.toString()));

		BigDecimal grossRevenue = request.sellingPrice().multiply(BigDecimal.valueOf(request.quantity()));
		BigDecimal costOfGoods = product.getCostPrice().multiply(BigDecimal.valueOf(request.quantity()));

		// Resolve the tenant's transaction tax (VAT / percentage tax) under their active tax
		// profile. With no profile configured, no tax is applied and behaviour is unchanged.
		// When a profile exists, the tax is isolated, deducted from revenue (if inclusive), and
		// the resulting net revenue drives profit — all frozen as a snapshot on the sale.
		Optional<MerchantTaxProfile> taxProfile = taxService.findProfile(userId);
		TransactionTaxResult tax = taxProfile
				.map(profile -> taxService.computeTransactionTax(profile, grossRevenue))
				.orElseGet(() -> TransactionTaxResult.none(grossRevenue));

		BigDecimal profit = tax.netAmount().subtract(costOfGoods);

		SaleTransaction sale = new SaleTransaction(
				user,
				product,
				request.quantity(),
				grossRevenue,
				profit,
				request.transactionDate()
		);
		sale.applyTransactionTax(tax.taxAmount(), tax.rateApplied());

		SaleTransaction savedSale = saleTransactionRepository.save(sale);
		eventPublisher.publishEvent(new SaleRecordedEvent(product, request.quantity()));

		return saleMapper.toResponse(savedSale, request.sellingPrice());
	}

	// Back-calculates the per-unit price from stored revenue ÷ quantity for display.
	private BigDecimal unitSellingPrice(SaleTransaction sale) {
		if (sale.getQuantity() == 0) {
			return BigDecimal.ZERO;
		}
		return sale.getRevenue().divide(BigDecimal.valueOf(sale.getQuantity()), 4, java.math.RoundingMode.HALF_UP);
	}

}
