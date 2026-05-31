package com.project.NexoraBackend.nexora.dashboard.service.impl;

import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.CategorySlice;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.ChartPoint;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.Summary;
import com.project.NexoraBackend.nexora.dashboard.dto.MonthComparisonResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MonthComparisonResponse.MonthDelta;
import com.project.NexoraBackend.nexora.dashboard.dto.MonthComparisonResponse.MonthSummary;
import com.project.NexoraBackend.nexora.dashboard.dto.PeriodSummaryResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.PeriodSummaryResponse.PeriodMetrics;
import com.project.NexoraBackend.nexora.dashboard.service.DashboardService;
import com.project.NexoraBackend.nexora.expenses.entity.Expense;
import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

	private final SaleTransactionRepository saleRepository;
	private final ExpenseRepository expenseRepository;
	private final ProductRepository productRepository;
	private final SecurityContextHelper securityContextHelper;

	@Override
	@Transactional(readOnly = true)
	public DashboardResponse getDashboard() {
		UUID userId = securityContextHelper.getCurrentUserId();
		List<SaleTransaction> sales = saleRepository.findAllByUser_Id(userId);
		List<Expense> expenses = expenseRepository.findAllByUser_Id(userId);
		List<Product> products = productRepository.findAllByUser_Id(userId);

		BigDecimal totalRevenue = sum(sales, SaleTransaction::getRevenue);
		BigDecimal totalExpenses = sum(expenses, Expense::getAmount);
		BigDecimal totalProfit = sum(sales, SaleTransaction::getProfit);
		BigDecimal inventoryValue = products.stream()
				.map(Product::calculateInventoryValue)
				.reduce(BigDecimal.ZERO, BigDecimal::add);

		return new DashboardResponse(
				new Summary(totalRevenue, totalExpenses, totalProfit.subtract(totalExpenses), inventoryValue),
				monthlySum(sales, SaleTransaction::getDate, SaleTransaction::getRevenue),
				expenses.stream()
						.collect(Collectors.groupingBy(
								e -> e.getCategory().name(),
								Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
						))
						.entrySet().stream()
						.map(e -> new CategorySlice(e.getKey(), e.getValue()))
						.sorted(Comparator.comparing(CategorySlice::category))
						.toList(),
				monthlyNetProfit(sales, expenses)
		);
	}

	private List<ChartPoint> monthlyNetProfit(List<SaleTransaction> sales, List<Expense> expenses) {
		Map<YearMonth, BigDecimal> profitByMonth = sales.stream().collect(Collectors.groupingBy(
				s -> YearMonth.from(s.getDate()),
				Collectors.reducing(BigDecimal.ZERO, SaleTransaction::getProfit, BigDecimal::add)
		));
		Map<YearMonth, BigDecimal> expenseByMonth = expenses.stream().collect(Collectors.groupingBy(
				e -> YearMonth.from(e.getDate()),
				Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
		));
		return Stream.concat(profitByMonth.keySet().stream(), expenseByMonth.keySet().stream())
				.distinct()
				.sorted()
				.map(ym -> new ChartPoint(
						ym.toString(),
						profitByMonth.getOrDefault(ym, BigDecimal.ZERO)
								.subtract(expenseByMonth.getOrDefault(ym, BigDecimal.ZERO))
				))
				.toList();
	}

	@Override
	@Transactional(readOnly = true)
	public MonthComparisonResponse compareMonths(YearMonth monthA, YearMonth monthB) {
		UUID userId = securityContextHelper.getCurrentUserId();
		MonthSummary a = monthSummary(userId, monthA);
		MonthSummary b = monthSummary(userId, monthB);
		MonthDelta delta = new MonthDelta(
				b.revenue().subtract(a.revenue()),
				b.expenses().subtract(a.expenses()),
				b.grossProfit().subtract(a.grossProfit()),
				b.netProfit().subtract(a.netProfit())
		);
		return new MonthComparisonResponse(a, b, delta);
	}

	@Override
	@Transactional(readOnly = true)
	public PeriodSummaryResponse getPeriodSummary() {
		UUID userId = securityContextHelper.getCurrentUserId();
		LocalDate today = LocalDate.now();
		LocalDate weekStart = today.with(DayOfWeek.MONDAY);
		YearMonth month = YearMonth.from(today);
		return new PeriodSummaryResponse(
				periodMetrics(userId, "Today", today, today),
				periodMetrics(userId, "This Week", weekStart, weekStart.plusDays(6)),
				periodMetrics(userId, "This Month", month.atDay(1), month.atEndOfMonth())
		);
	}

	private PeriodMetrics periodMetrics(UUID userId, String label, LocalDate start, LocalDate end) {
		BigDecimal revenue = saleRepository.sumRevenueByUserBetween(userId, start, end);
		BigDecimal grossProfit = saleRepository.sumProfitByUserBetween(userId, start, end);
		BigDecimal expenses = expenseRepository.sumAmountByUserBetween(userId, start, end);
		return new PeriodMetrics(label, revenue, grossProfit.subtract(expenses));
	}

	private MonthSummary monthSummary(UUID userId, YearMonth month) {
		LocalDate start = month.atDay(1);
		LocalDate end = month.atEndOfMonth();
		BigDecimal revenue = saleRepository.sumRevenueByUserBetween(userId, start, end);
		BigDecimal grossProfit = saleRepository.sumProfitByUserBetween(userId, start, end);
		BigDecimal expenses = expenseRepository.sumAmountByUserBetween(userId, start, end);
		return new MonthSummary(
				month.toString(),
				revenue,
				expenses,
				grossProfit,
				grossProfit.subtract(expenses)
		);
	}

	private <T> BigDecimal sum(List<T> items, java.util.function.Function<T, BigDecimal> value) {
		return items.stream().map(value).reduce(BigDecimal.ZERO, BigDecimal::add);
	}

	private <T> List<ChartPoint> monthlySum(
			List<T> items,
			java.util.function.Function<T, java.time.LocalDate> dateFn,
			java.util.function.Function<T, BigDecimal> valueFn
	) {
		Map<YearMonth, BigDecimal> grouped = items.stream().collect(Collectors.groupingBy(
				item -> YearMonth.from(dateFn.apply(item)),
				Collectors.reducing(BigDecimal.ZERO, valueFn, BigDecimal::add)
		));
		return grouped.entrySet().stream()
				.sorted(Map.Entry.comparingByKey())
				.map(e -> new ChartPoint(e.getKey().toString(), e.getValue()))
				.toList();
	}

}
