package com.project.NexoraBackend.nexora.moderation.service;

import com.project.NexoraBackend.nexora.moderation.dto.SuspicionResult;
import com.project.NexoraBackend.nexora.moderation.entity.Severity;
import com.project.NexoraBackend.nexora.moderation.entity.SuspiciousActivityLog;
import com.project.NexoraBackend.nexora.moderation.repository.SuspiciousActivityLogRepository;
import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SuspiciousActivityService {

	private static final int SPAM_TRANSACTIONS_PER_MINUTE = 100;
	private static final BigDecimal REVENUE_SPIKE_MULTIPLIER = BigDecimal.valueOf(10);

	private final SaleTransactionRepository saleTransactionRepository;
	private final SuspiciousActivityLogRepository suspiciousActivityLogRepository;

	@Transactional(readOnly = true)
	public SuspicionResult detectSpam(UUID userId) {
		Map<Instant, Long> perMinute = new java.util.HashMap<>();
		for (SaleTransaction sale : sales(userId)) {
			if (sale.getCreatedAt() == null) {
				continue;
			}
			Instant minute = sale.getCreatedAt().truncatedTo(ChronoUnit.MINUTES);
			long count = perMinute.merge(minute, 1L, Long::sum);
			if (count > SPAM_TRANSACTIONS_PER_MINUTE) {
				return SuspicionResult.flag(Severity.HIGH,
						"More than " + SPAM_TRANSACTIONS_PER_MINUTE + " transactions in one minute");
			}
		}
		return SuspicionResult.clear();
	}

	@Transactional(readOnly = true)
	public SuspicionResult detectInventoryAnomalies(UUID userId) {
		for (SaleTransaction sale : sales(userId)) {
			if (sale.getQuantity() <= 0 || sale.getProduct().getQuantity() < 0) {
				return SuspicionResult.flag(Severity.MEDIUM,
						"Inventory inconsistency: non-positive sale quantity or negative stock");
			}
		}
		return SuspicionResult.clear();
	}

	@Transactional(readOnly = true)
	public SuspicionResult detectAbnormalRevenue(UUID userId) {
		Map<LocalDate, BigDecimal> dailyRevenue = new TreeMap<>();
		for (SaleTransaction sale : sales(userId)) {
			dailyRevenue.merge(sale.getDate(), sale.getRevenue(), BigDecimal::add);
		}

		BigDecimal previous = null;
		for (BigDecimal revenue : dailyRevenue.values()) {
			if (previous != null
					&& previous.signum() > 0
					&& revenue.compareTo(previous.multiply(REVENUE_SPIKE_MULTIPLIER)) > 0) {
				return SuspicionResult.flag(Severity.HIGH, "Daily revenue spike above 1000%");
			}
			previous = revenue;
		}
		return SuspicionResult.clear();
	}

	@Transactional(readOnly = true)
	public SuspicionResult detectDuplicateTransactions(UUID userId) {
		Map<String, Long> fingerprints = new java.util.HashMap<>();
		for (SaleTransaction sale : sales(userId)) {
			String fingerprint = sale.getProduct().getId() + "|" + sale.getRevenue() + "|" + sale.getDate();
			if (fingerprints.merge(fingerprint, 1L, Long::sum) > 1) {
				return SuspicionResult.flag(Severity.MEDIUM, "Duplicate transaction pattern detected");
			}
		}
		return SuspicionResult.clear();
	}

	@Transactional
	public List<SuspicionResult> analyze(UUID userId) {
		List<SuspicionResult> flags = new ArrayList<>();
		for (SuspicionResult result : List.of(
				detectSpam(userId),
				detectInventoryAnomalies(userId),
				detectAbnormalRevenue(userId),
				detectDuplicateTransactions(userId))) {
			if (result.flagged()) {
				flags.add(result);
				suspiciousActivityLogRepository.save(
						new SuspiciousActivityLog(userId, result.reason(), result.severity()));
			}
		}
		return flags;
	}

	private List<SaleTransaction> sales(UUID userId) {
		return saleTransactionRepository.findAllByUser_Id(userId);
	}

}

