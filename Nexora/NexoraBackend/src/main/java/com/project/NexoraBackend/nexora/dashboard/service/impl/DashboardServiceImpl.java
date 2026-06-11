package com.project.NexoraBackend.nexora.dashboard.service.impl;

import com.project.NexoraBackend.nexora.auth.security.SecurityContextHelper;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.CategorySlice;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.ChartPoint;
import com.project.NexoraBackend.nexora.dashboard.dto.DashboardResponse.Summary;
import com.project.NexoraBackend.nexora.dashboard.dto.MetricSeriesResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MetricSeriesResponse.MetricSeries;
import com.project.NexoraBackend.nexora.dashboard.dto.MetricTrendsResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MetricTrendsResponse.TrendPoint;
import com.project.NexoraBackend.nexora.dashboard.dto.MonthComparisonResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.MonthComparisonResponse.MonthDelta;
import com.project.NexoraBackend.nexora.dashboard.dto.MonthComparisonResponse.MonthSummary;
import com.project.NexoraBackend.nexora.dashboard.dto.PeriodSummaryResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.PeriodSummaryResponse.PeriodMetrics;
import com.project.NexoraBackend.nexora.dashboard.dto.ProductBreakdownResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.ProductBreakdownResponse.ProductSlice;
import com.project.NexoraBackend.nexora.dashboard.dto.TaxSummaryResponse;
import com.project.NexoraBackend.nexora.dashboard.dto.TaxSummaryResponse.TaxPeriodPoint;
import com.project.NexoraBackend.nexora.dashboard.service.DashboardService;
import com.project.NexoraBackend.nexora.expenses.entity.Expense;
import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxContext;
import com.project.NexoraBackend.nexora.tax.dto.IncomeTaxResult;
import com.project.NexoraBackend.nexora.tax.entity.MerchantTaxProfile;
import com.project.NexoraBackend.nexora.tax.service.TaxService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

// Builds every dashboard view by loading the user's sales/expenses/products and
// aggregating them in memory (totals, monthly series, period summaries, trends).
// Private helpers (bucketByDate, sumRange, etc.) keep the aggregation DRY.
@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

	private final SaleTransactionRepository saleRepository;
	private final ExpenseRepository expenseRepository;
	private final ProductRepository productRepository;
	private final SecurityContextHelper securityContextHelper;
	private final TaxService taxService;
	// Business-zone clock so "today" rolls over at the user's local midnight
	// instead of the JVM default (UTC on Railway). See BusinessTimeConfig.
	private final Clock clock;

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

	// Computes today / this-week (Mon-start) / this-month revenue and net profit
	// by bucketing the user's sales and expenses by date and summing each window.
	@Override
	@Transactional(readOnly = true)
	public PeriodSummaryResponse getPeriodSummary() {
		UUID userId = securityContextHelper.getCurrentUserId();
		List<SaleTransaction> sales = saleRepository.findAllByUser_Id(userId);
		List<Expense> expenses = expenseRepository.findAllByUser_Id(userId);

		Map<LocalDate, BigDecimal> revenueByDate = bucketByDate(sales, SaleTransaction::getDate, SaleTransaction::getRevenue);
		Map<LocalDate, BigDecimal> profitByDate = bucketByDate(sales, SaleTransaction::getDate, SaleTransaction::getProfit);
		Map<LocalDate, BigDecimal> expenseByDate = bucketByDate(expenses, Expense::getDate, Expense::getAmount);

		LocalDate today = LocalDate.now(clock);
		LocalDate weekStart = today.with(DayOfWeek.MONDAY);
		YearMonth month = YearMonth.from(today);

		return new PeriodSummaryResponse(
				metrics("Today", today, today, revenueByDate, profitByDate, expenseByDate),
				metrics("This Week", weekStart, weekStart.plusDays(6), revenueByDate, profitByDate, expenseByDate),
				metrics("This Month", month.atDay(1), month.atEndOfMonth(), revenueByDate, profitByDate, expenseByDate)
		);
	}

	@Override
	@Transactional(readOnly = true)
	public MetricTrendsResponse getTrends() {
		UUID userId = securityContextHelper.getCurrentUserId();
		List<SaleTransaction> sales = saleRepository.findAllByUser_Id(userId);
		List<Expense> expenses = expenseRepository.findAllByUser_Id(userId);

		Map<LocalDate, BigDecimal> revenueByDate = bucketByDate(sales, SaleTransaction::getDate, SaleTransaction::getRevenue);
		Map<LocalDate, BigDecimal> profitByDate = bucketByDate(sales, SaleTransaction::getDate, SaleTransaction::getProfit);
		Map<LocalDate, BigDecimal> expenseByDate = bucketByDate(expenses, Expense::getDate, Expense::getAmount);

		LocalDate today = LocalDate.now(clock);
		LocalDate weekStart = today.with(DayOfWeek.MONDAY);
		YearMonth month = YearMonth.from(today);
		// Trends span the full history, from the first recorded activity up to today.
		LocalDate earliest = earliestActivity(sales, expenses, today);

		List<TrendPoint> daily = new ArrayList<>();
		for (LocalDate day = earliest; !day.isAfter(today); day = day.plusDays(1)) {
			daily.add(trendPoint(day.toString(), day, day, revenueByDate, profitByDate, expenseByDate));
		}

		List<TrendPoint> weekly = new ArrayList<>();
		for (LocalDate w = earliest.with(DayOfWeek.MONDAY); !w.isAfter(weekStart); w = w.plusWeeks(1)) {
			weekly.add(trendPoint(w.toString(), w, w.plusDays(6), revenueByDate, profitByDate, expenseByDate));
		}

		List<TrendPoint> monthly = new ArrayList<>();
		for (YearMonth m = YearMonth.from(earliest); !m.isAfter(month); m = m.plusMonths(1)) {
			monthly.add(trendPoint(m.toString(), m.atDay(1), m.atEndOfMonth(), revenueByDate, profitByDate, expenseByDate));
		}

		return new MetricTrendsResponse(daily, weekly, monthly);
	}

	private PeriodMetrics metrics(
			String label,
			LocalDate start,
			LocalDate end,
			Map<LocalDate, BigDecimal> revenueByDate,
			Map<LocalDate, BigDecimal> profitByDate,
			Map<LocalDate, BigDecimal> expenseByDate
	) {
		BigDecimal revenue = sumRange(revenueByDate, start, end);
		BigDecimal grossProfit = sumRange(profitByDate, start, end);
		BigDecimal expenses = sumRange(expenseByDate, start, end);
		return new PeriodMetrics(label, revenue, grossProfit.subtract(expenses));
	}

	private TrendPoint trendPoint(
			String label,
			LocalDate start,
			LocalDate end,
			Map<LocalDate, BigDecimal> revenueByDate,
			Map<LocalDate, BigDecimal> profitByDate,
			Map<LocalDate, BigDecimal> expenseByDate
	) {
		BigDecimal revenue = sumRange(revenueByDate, start, end);
		BigDecimal grossProfit = sumRange(profitByDate, start, end);
		BigDecimal expenses = sumRange(expenseByDate, start, end);
		return new TrendPoint(label, revenue, grossProfit.subtract(expenses));
	}

	private LocalDate earliestActivity(List<SaleTransaction> sales, List<Expense> expenses, LocalDate fallback) {
		return Stream.concat(
						sales.stream().map(SaleTransaction::getDate),
						expenses.stream().map(Expense::getDate)
				)
				.min(Comparator.naturalOrder())
				.orElse(fallback);
	}

	private BigDecimal sumRange(Map<LocalDate, BigDecimal> byDate, LocalDate start, LocalDate end) {
		BigDecimal total = BigDecimal.ZERO;
		for (LocalDate day = start; !day.isAfter(end); day = day.plusDays(1)) {
			total = total.add(byDate.getOrDefault(day, BigDecimal.ZERO));
		}
		return total;
	}

	// Groups a list (sales or expenses) into a date → summed-value map, the common
	// building block for the period and trend calculations.
	private <T> Map<LocalDate, BigDecimal> bucketByDate(
			List<T> items,
			Function<T, LocalDate> dateFn,
			Function<T, BigDecimal> valueFn
	) {
		return items.stream().collect(Collectors.groupingBy(
				dateFn,
				Collectors.reducing(BigDecimal.ZERO, valueFn, BigDecimal::add)
		));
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

	// ---- Additive feature methods (OCP) -----------------------------------------

	@Override
	@Transactional(readOnly = true)
	public PeriodMetrics getYearlyPeriod() {
		UUID userId = securityContextHelper.getCurrentUserId();
		LocalDate today = LocalDate.now(clock);
		LocalDate start = today.withDayOfYear(1);
		LocalDate end = today.withDayOfYear(today.lengthOfYear());

		BigDecimal revenue = saleRepository.sumRevenueByUserBetween(userId, start, end);
		BigDecimal grossProfit = saleRepository.sumProfitByUserBetween(userId, start, end);
		BigDecimal expenses = expenseRepository.sumAmountByUserBetween(userId, start, end);
		return new PeriodMetrics("This Year", revenue, grossProfit.subtract(expenses));
	}

	@Override
	@Transactional(readOnly = true)
	public List<TrendPoint> getYearlyTrend() {
		UUID userId = securityContextHelper.getCurrentUserId();
		List<SaleTransaction> sales = saleRepository.findAllByUser_Id(userId);
		List<Expense> expenses = expenseRepository.findAllByUser_Id(userId);

		Map<LocalDate, BigDecimal> revenueByDate = bucketByDate(sales, SaleTransaction::getDate, SaleTransaction::getRevenue);
		Map<LocalDate, BigDecimal> profitByDate = bucketByDate(sales, SaleTransaction::getDate, SaleTransaction::getProfit);
		Map<LocalDate, BigDecimal> expenseByDate = bucketByDate(expenses, Expense::getDate, Expense::getAmount);

		LocalDate today = LocalDate.now(clock);
		LocalDate earliest = earliestActivity(sales, expenses, today);

		List<TrendPoint> yearly = new ArrayList<>();
		for (int year = earliest.getYear(); year <= today.getYear(); year++) {
			LocalDate start = LocalDate.of(year, 1, 1);
			LocalDate end = LocalDate.of(year, 12, 31);
			yearly.add(trendPoint(String.valueOf(year), start, end, revenueByDate, profitByDate, expenseByDate));
		}
		return yearly;
	}

	@Override
	@Transactional(readOnly = true)
	public List<CategorySlice> getExpenseBreakdown() {
		UUID userId = securityContextHelper.getCurrentUserId();
		List<Expense> expenses = expenseRepository.findAllByUser_Id(userId);
		return expenses.stream()
				.collect(Collectors.groupingBy(
						e -> e.getCategory().name(),
						Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
				))
				.entrySet().stream()
				.map(e -> new CategorySlice(e.getKey(), e.getValue()))
				.sorted(Comparator.comparing(CategorySlice::amount).reversed())
				.toList();
	}

	@Override
	@Transactional(readOnly = true)
	public ProductBreakdownResponse getProductBreakdown(int topN) {
		int safeTopN = Math.max(1, topN);
		UUID userId = securityContextHelper.getCurrentUserId();
		List<SaleTransaction> sales = saleRepository.findAllByUser_Id(userId);

		// Group all sales by product and accumulate units + revenue in one pass.
		Map<UUID, ProductAggregate> byProduct = new java.util.LinkedHashMap<>();
		for (SaleTransaction s : sales) {
			Product p = s.getProduct();
			byProduct.computeIfAbsent(p.getId(), id -> new ProductAggregate(p.getName()))
					.add(s.getQuantity(), s.getRevenue());
		}

		List<ProductAggregate> ranked = byProduct.values().stream()
				.sorted(Comparator.comparingLong(ProductAggregate::units).reversed())
				.toList();

		List<ProductSlice> slices = new ArrayList<>();
		long totalUnits = 0;
		BigDecimal totalRevenue = BigDecimal.ZERO;

		for (int i = 0; i < ranked.size() && i < safeTopN; i++) {
			ProductAggregate agg = ranked.get(i);
			slices.add(new ProductSlice(agg.name(), agg.units(), agg.revenue(), false));
			totalUnits += agg.units();
			totalRevenue = totalRevenue.add(agg.revenue());
		}

		// Anything past topN collapses into an "Other" slice — keeps the chart legible
		// regardless of how many distinct products the user has created (dynamic grouping).
		if (ranked.size() > safeTopN) {
			long otherUnits = 0;
			BigDecimal otherRevenue = BigDecimal.ZERO;
			for (int i = safeTopN; i < ranked.size(); i++) {
				otherUnits += ranked.get(i).units();
				otherRevenue = otherRevenue.add(ranked.get(i).revenue());
			}
			slices.add(new ProductSlice("Other", otherUnits, otherRevenue, true));
			totalUnits += otherUnits;
			totalRevenue = totalRevenue.add(otherRevenue);
		}

		return new ProductBreakdownResponse(slices, totalUnits, totalRevenue, ranked.size());
	}

	@Override
	@Transactional(readOnly = true)
	public MetricSeriesResponse getRevenueProfitOverview(int months) {
		int safeMonths = Math.max(1, months);
		UUID userId = securityContextHelper.getCurrentUserId();
		List<SaleTransaction> sales = saleRepository.findAllByUser_Id(userId);
		List<Expense> expenses = expenseRepository.findAllByUser_Id(userId);

		Map<YearMonth, BigDecimal> revenueByMonth = sales.stream().collect(Collectors.groupingBy(
				s -> YearMonth.from(s.getDate()),
				Collectors.reducing(BigDecimal.ZERO, SaleTransaction::getRevenue, BigDecimal::add)
		));
		Map<YearMonth, BigDecimal> profitByMonth = sales.stream().collect(Collectors.groupingBy(
				s -> YearMonth.from(s.getDate()),
				Collectors.reducing(BigDecimal.ZERO, SaleTransaction::getProfit, BigDecimal::add)
		));
		Map<YearMonth, BigDecimal> expenseByMonth = expenses.stream().collect(Collectors.groupingBy(
				e -> YearMonth.from(e.getDate()),
				Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
		));

		YearMonth end = YearMonth.now(clock);
		YearMonth start = end.minusMonths(safeMonths - 1L);

		List<String> categories = new ArrayList<>(safeMonths);
		List<BigDecimal> revenueValues = new ArrayList<>(safeMonths);
		List<BigDecimal> netProfitValues = new ArrayList<>(safeMonths);

		for (YearMonth m = start; !m.isAfter(end); m = m.plusMonths(1)) {
			categories.add(m.toString());
			revenueValues.add(revenueByMonth.getOrDefault(m, BigDecimal.ZERO));
			BigDecimal gross = profitByMonth.getOrDefault(m, BigDecimal.ZERO);
			BigDecimal exp = expenseByMonth.getOrDefault(m, BigDecimal.ZERO);
			netProfitValues.add(gross.subtract(exp));
		}

		// To add a third metric (e.g. "expenses"), add another MetricSeries here.
		// The frontend's MultiSeriesLineChart iterates `series` and draws one
		// <Line> per entry, so no chart code needs to change.
		List<MetricSeries> series = List.of(
				new MetricSeries("revenue", "Revenue", revenueValues),
				new MetricSeries("netProfit", "Net Profit", netProfitValues)
		);
		return new MetricSeriesResponse(categories, series);
	}

	// Tax analytics for the current tax year. Transaction tax is summed from the frozen per-sale
	// snapshots; income tax is estimated by the tenant's active TaxStrategy on the year's totals.
	// Monthly/yearly history comes from a native EXTRACT aggregation.
	@Override
	@Transactional(readOnly = true)
	public TaxSummaryResponse getTaxSummary() {
		UUID userId = securityContextHelper.getCurrentUserId();
		int year = LocalDate.now(clock).getYear();
		LocalDate start = LocalDate.of(year, 1, 1);
		LocalDate end = LocalDate.of(year, 12, 31);

		BigDecimal grossRevenue = saleRepository.sumRevenueByUserBetween(userId, start, end);
		BigDecimal transactionTax = saleRepository.sumTransactionTaxByUserBetween(userId, start, end);
		BigDecimal netRevenue = grossRevenue.subtract(transactionTax);
		// Stored profit is already net of transaction tax: netRevenue − cost of goods sold.
		// That makes it the "gross income" base for MCIT.
		BigDecimal grossIncome = saleRepository.sumProfitByUserBetween(userId, start, end);
		BigDecimal totalExpenses = expenseRepository.sumAmountByUserBetween(userId, start, end);
		BigDecimal preTaxNetProfit = grossIncome.subtract(totalExpenses);

		Optional<MerchantTaxProfile> profileOpt = taxService.findProfile(userId);

		BigDecimal estimatedIncomeTax = BigDecimal.ZERO;
		String basis = "No tax profile configured";
		String entityType = "—";
		String regime = "—";
		boolean configured = false;

		if (profileOpt.isPresent()) {
			MerchantTaxProfile profile = profileOpt.get();
			configured = true;
			entityType = profile.getEntityType().name();
			regime = profile.getTaxRegime().name();

			IncomeTaxContext context = new IncomeTaxContext(
					netRevenue, grossIncome, preTaxNetProfit, profile.getAssetValue());
			IncomeTaxResult incomeTax = taxService.computeIncomeTax(profile, context);
			estimatedIncomeTax = incomeTax.taxDue();
			basis = incomeTax.basis();
		}

		BigDecimal afterTaxNetProfit = preTaxNetProfit.subtract(estimatedIncomeTax);

		List<Object[]> rows = saleRepository.aggregateMonthlyTax(userId);

		return new TaxSummaryResponse(
				year,
				configured,
				entityType,
				regime,
				basis,
				scale2(grossRevenue),
				scale2(netRevenue),
				scale2(transactionTax),
				scale2(preTaxNetProfit),
				scale2(estimatedIncomeTax),
				scale2(afterTaxNetProfit),
				monthlyTaxPoints(rows, year),
				yearlyTaxPoints(rows)
		);
	}

	// Current-year months from the native aggregation.
	private List<TaxPeriodPoint> monthlyTaxPoints(List<Object[]> rows, int year) {
		List<TaxPeriodPoint> points = new ArrayList<>();
		for (Object[] r : rows) {
			int rowYear = toInt(r[0]);
			if (rowYear != year) {
				continue;
			}
			points.add(new TaxPeriodPoint(
					String.format("%04d-%02d", rowYear, toInt(r[1])),
					scale2(toBig(r[2])),
					scale2(toBig(r[3])),
					scale2(toBig(r[4]))
			));
		}
		return points;
	}

	// All years rolled up from the native aggregation.
	private List<TaxPeriodPoint> yearlyTaxPoints(List<Object[]> rows) {
		Map<Integer, BigDecimal[]> byYear = new LinkedHashMap<>();
		for (Object[] r : rows) {
			int rowYear = toInt(r[0]);
			BigDecimal[] acc = byYear.computeIfAbsent(rowYear,
					k -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO});
			acc[0] = acc[0].add(toBig(r[2]));
			acc[1] = acc[1].add(toBig(r[3]));
			acc[2] = acc[2].add(toBig(r[4]));
		}
		return byYear.entrySet().stream()
				.sorted(Map.Entry.comparingByKey())
				.map(e -> new TaxPeriodPoint(
						String.valueOf(e.getKey()),
						scale2(e.getValue()[0]),
						scale2(e.getValue()[1]),
						scale2(e.getValue()[2])))
				.toList();
	}

	private static int toInt(Object value) {
		return ((Number) value).intValue();
	}

	private static BigDecimal toBig(Object value) {
		if (value == null) {
			return BigDecimal.ZERO;
		}
		if (value instanceof BigDecimal bd) {
			return bd;
		}
		return new BigDecimal(value.toString());
	}

	private static BigDecimal scale2(BigDecimal value) {
		return (value == null ? BigDecimal.ZERO : value).setScale(2, RoundingMode.HALF_UP);
	}

	// Mutable accumulator used by getProductBreakdown — class-private, kept here
	// because it's only meaningful to that one aggregation.
	private static final class ProductAggregate {
		private final String name;
		private long units;
		private BigDecimal revenue = BigDecimal.ZERO;

		ProductAggregate(String name) {
			this.name = name;
		}

		void add(int qty, BigDecimal rev) {
			this.units += qty;
			this.revenue = this.revenue.add(rev);
		}

		String name() { return name; }
		long units() { return units; }
		BigDecimal revenue() { return revenue; }
	}

}
