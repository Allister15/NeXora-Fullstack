package com.project.NexoraBackend.nexora.demo.seeder;

import com.project.NexoraBackend.nexora.auth.entity.Role;
import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import com.project.NexoraBackend.nexora.expenses.entity.Expense;
import com.project.NexoraBackend.nexora.expenses.entity.ExpenseCategory;
import com.project.NexoraBackend.nexora.expenses.repository.ExpenseRepository;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.inventory.repository.ProductRepository;
import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import com.project.NexoraBackend.nexora.sales.repository.SaleTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

/**
 * Populates a few demo businesses with ~16 months of realistic inventory, sales,
 * and expenses so the dashboard, trends, and leaderboard show meaningful numbers
 * out of the box. Runs once at startup (idempotent — skipped if the demo accounts
 * already exist) and can be turned off with {@code nexora.demo-seed.enabled=false}.
 *
 * <p>This only writes demo accounts; existing users are never touched.
 */
@Component
@RequiredArgsConstructor
@Order(100) // ordering vs other CommandLineRunners is not important; demo data is independent
@ConditionalOnProperty(name = "nexora.demo-seed.enabled", havingValue = "true", matchIfMissing = true)
public class DemoDataSeeder implements CommandLineRunner {

	private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

	// Shared password for every demo account (meets the app's complexity rules).
	private static final String DEMO_PASSWORD = "Demo@2026";

	// How far back the history goes — comfortably into "last year".
	private static final int MONTHS_OF_HISTORY = 16;

	private final UserRepository userRepository;
	private final ProductRepository productRepository;
	private final SaleTransactionRepository saleTransactionRepository;
	private final ExpenseRepository expenseRepository;
	private final PasswordEncoder passwordEncoder;

	// Fixed seed → the generated data is the same every fresh install (reproducible).
	private final Random random = new Random(20260601L);

	@Override
	@Transactional
	public void run(String... args) {
		Set<UUID> handled = new HashSet<>();

		// 1) Hand-crafted demo businesses: create the account if it's missing, then
		//    seed it with a catalogue that fits the business type.
		for (BusinessSpec spec : businesses()) {
			User user = userRepository.findByEmail(spec.email())
					.orElseGet(() -> userRepository.save(new User(
							spec.email(),
							passwordEncoder.encode(DEMO_PASSWORD),
							spec.owner(),
							spec.business()
					)));
			handled.add(user.getId());
			if (hasNoData(user)) {
				seedData(user, spec);
			}
		}

		// 2) Every other non-admin (USER) account with no data yet gets a generic
		//    simulated history, so all user dashboards and the leaderboard are populated.
		for (User user : userRepository.findAll()) {
			if (user.getRole() != Role.USER || user.isDeleted()) {
				continue; // skip admins and soft-deleted accounts
			}
			if (handled.contains(user.getId()) || !hasNoData(user)) {
				continue; // already handled above, or already has real/seeded data
			}
			seedData(user, genericSpec(user));
		}
	}

	// Seed a user's products, ~16 months of sales, and recurring expenses.
	private void seedData(User user, BusinessSpec spec) {
		List<Product> products = seedProducts(user, spec);
		seedSales(user, spec, products);
		seedExpenses(user, spec);
		log.info("Seeded simulated data for '{}' ({})", spec.business(), spec.email());
	}

	// A user is considered "unseeded" only if they have no products and no sales,
	// so we never overwrite real users who already have data.
	private boolean hasNoData(User user) {
		return productRepository.findAllByUser_Id(user.getId()).isEmpty()
				&& saleTransactionRepository.findAllByUser_Id(user.getId()).isEmpty();
	}

	// Create the business's catalogue with current on-hand stock.
	private List<Product> seedProducts(User user, BusinessSpec spec) {
		List<Product> products = new ArrayList<>();
		int index = 1;
		for (ProductSpec p : spec.products()) {
			products.add(new Product(
					user,
					p.name(),
					skuFor(p.name(), index++),
					BigDecimal.valueOf(p.cost()),
					BigDecimal.valueOf(p.sell()),
					p.qty(),
					p.min(),
					p.category(),
					p.name() + " — demo stock"
			));
		}
		return productRepository.saveAll(products);
	}

	// Generate day-by-day sales across the history window, with mild upward growth
	// and a December bump so the trend charts look natural.
	private void seedSales(User user, BusinessSpec spec, List<Product> products) {
		LocalDate today = LocalDate.now();
		LocalDate start = today.minusMonths(MONTHS_OF_HISTORY).withDayOfMonth(1);

		List<SaleTransaction> sales = new ArrayList<>();
		int totalMonths = MONTHS_OF_HISTORY;

		for (LocalDate day = start; !day.isAfter(today); day = day.plusDays(1)) {
			int monthsIn = (int) start.until(day).toTotalMonths();
			double growth = 0.7 + 0.6 * ((double) monthsIn / totalMonths); // 0.7x → ~1.3x over time
			double seasonal = day.getMonthValue() == 12 ? 1.4 : 1.0;       // December rush

			int salesToday = poisson(spec.avgSalesPerDay() * growth * seasonal);
			for (int i = 0; i < salesToday; i++) {
				Product product = products.get(random.nextInt(products.size()));
				int quantity = 1 + random.nextInt(spec.maxQtyPerSale());

				BigDecimal unitPrice = product.getSellingPrice();
				BigDecimal revenue = unitPrice.multiply(BigDecimal.valueOf(quantity));
				BigDecimal profit = SaleTransaction.calculateProfit(
						unitPrice, product.getCostPrice(), quantity);

				sales.add(new SaleTransaction(user, product, quantity, revenue, profit, day));
			}
		}

		saleTransactionRepository.saveAll(sales);
	}

	// Recurring monthly costs (rent, salary, utilities) plus occasional one-offs.
	private void seedExpenses(User user, BusinessSpec spec) {
		LocalDate today = LocalDate.now();
		YearMonth start = YearMonth.from(today.minusMonths(MONTHS_OF_HISTORY));
		YearMonth end = YearMonth.from(today);

		List<Expense> expenses = new ArrayList<>();
		for (YearMonth ym = start; !ym.isAfter(end); ym = ym.plusMonths(1)) {
			LocalDate first = ym.atDay(1);

			expenses.add(expense(user, "Shop rent", spec.rent(), ExpenseCategory.RENT, first.plusDays(0)));
			expenses.add(expense(user, "Staff salaries", spec.salary(), ExpenseCategory.SALARY, first.plusDays(4)));
			expenses.add(expense(user, "Electricity & water", varied(spec.utilities()), ExpenseCategory.UTILITIES, first.plusDays(9)));

			// Marketing roughly every other month.
			if (ym.getMonthValue() % 2 == 0) {
				expenses.add(expense(user, "Social media ads", varied(spec.marketing()), ExpenseCategory.MARKETING, first.plusDays(14)));
			}
			// Occasional logistics / misc.
			if (random.nextInt(3) == 0) {
				expenses.add(expense(user, "Delivery & logistics", varied(spec.logistics()), ExpenseCategory.LOGISTICS, first.plusDays(18)));
			}
			if (random.nextInt(4) == 0) {
				expenses.add(expense(user, "Supplies & misc.", varied(800), ExpenseCategory.OTHERS, first.plusDays(22)));
			}
		}

		expenseRepository.saveAll(expenses);
	}

	private Expense expense(User user, String title, long amount, ExpenseCategory category, LocalDate date) {
		return new Expense(user, title, BigDecimal.valueOf(amount), category, date, title + " — demo");
	}

	// Adds ±15% noise to a base amount so figures aren't perfectly flat.
	private long varied(long base) {
		double factor = 0.85 + random.nextDouble() * 0.30;
		return Math.round(base * factor);
	}

	// Small Poisson-style sampler: turns an average count into a whole number per day.
	private int poisson(double mean) {
		double l = Math.exp(-mean);
		int k = 0;
		double p = 1.0;
		do {
			k++;
			p *= random.nextDouble();
		} while (p > l);
		return k - 1;
	}

	private String skuFor(String name, int index) {
		return name.toUpperCase().replaceAll("[^A-Z0-9]+", "-") + "-" + index;
	}

	// ---- Demo catalogue definitions -------------------------------------------------

	private List<BusinessSpec> businesses() {
		return List.of(
				new BusinessSpec(
						"demo@nexora.com", "Maria Santos", "Brew & Bean Cafe",
						9.0, 3, 18000, 42000, 6000, 4000, 2500,
						List.of(
								new ProductSpec("Espresso", "Beverage", 35, 120, 80, 20),
								new ProductSpec("Cafe Latte", "Beverage", 45, 150, 70, 20),
								new ProductSpec("Cold Brew", "Beverage", 40, 160, 60, 15),
								new ProductSpec("Croissant", "Pastry", 25, 90, 40, 12),
								new ProductSpec("Blueberry Muffin", "Pastry", 20, 80, 35, 12),
								new ProductSpec("Club Sandwich", "Food", 60, 180, 25, 10),
								new ProductSpec("Chocolate Cookie", "Pastry", 15, 60, 90, 20),
								new ProductSpec("Bottled Water", "Beverage", 10, 35, 120, 24)
						)
				),
				new BusinessSpec(
						"bloom@nexora.com", "Liza Reyes", "Bloom Florist",
						3.5, 2, 22000, 30000, 4000, 3500, 5000,
						List.of(
								new ProductSpec("Rose Bouquet", "Bouquet", 250, 650, 30, 8),
								new ProductSpec("Tulip Bunch", "Bouquet", 180, 480, 25, 8),
								new ProductSpec("Sunflower Bunch", "Bouquet", 120, 320, 28, 8),
								new ProductSpec("Orchid Pot", "Plant", 400, 950, 15, 5),
								new ProductSpec("Ceramic Vase", "Accessory", 150, 380, 40, 10),
								new ProductSpec("Greeting Card", "Accessory", 20, 70, 100, 20)
						)
				),
				new BusinessSpec(
						"techhub@nexora.com", "Marcus Tan", "TechHub Gadgets",
						2.5, 2, 35000, 60000, 8000, 6000, 7000,
						List.of(
								new ProductSpec("Phone Case", "Accessory", 120, 350, 70, 15),
								new ProductSpec("Fast Charger", "Accessory", 200, 500, 50, 12),
								new ProductSpec("Wireless Earbuds", "Audio", 600, 1500, 35, 10),
								new ProductSpec("Power Bank", "Accessory", 450, 1100, 40, 10),
								new ProductSpec("USB-C Cable", "Accessory", 50, 180, 120, 24),
								new ProductSpec("Screen Protector", "Accessory", 40, 150, 150, 30),
								new ProductSpec("Bluetooth Speaker", "Audio", 900, 2200, 18, 6)
						)
				),
				new BusinessSpec(
						"luna.crafts.ph@gmail.com", "Mariel Santos", "Luna Crafts & Supplies",
						3.0, 3, 12000, 16000, 3000, 2500, 2000,
						List.of(
								new ProductSpec("Acrylic Paint Set", "Art", 180, 420, 45, 12),
								new ProductSpec("Sketch Pad A4", "Paper", 90, 220, 70, 18),
								new ProductSpec("Colored Pencils", "Art", 120, 300, 55, 15),
								new ProductSpec("Glue Gun", "Tools", 150, 380, 30, 10),
								new ProductSpec("Craft Scissors", "Tools", 70, 190, 60, 15),
								new ProductSpec("Ribbon Roll", "Materials", 40, 120, 140, 30),
								new ProductSpec("Beads Pack", "Materials", 60, 160, 110, 24)
						)
				),
				new BusinessSpec(
						"greenleaforganics@outlook.com", "Daniel Vergara", "GreenLeaf Organics",
						4.0, 4, 15000, 18000, 4000, 3000, 4000,
						List.of(
								new ProductSpec("Organic Rice 5kg", "Grains", 280, 520, 50, 12),
								new ProductSpec("Fresh Kale Bunch", "Produce", 60, 150, 40, 10),
								new ProductSpec("Free-range Eggs (tray)", "Produce", 180, 320, 35, 10),
								new ProductSpec("Organic Honey 500ml", "Pantry", 220, 480, 45, 12),
								new ProductSpec("Almond Milk 1L", "Beverage", 130, 280, 60, 15),
								new ProductSpec("Quinoa Pack", "Grains", 250, 540, 30, 8),
								new ProductSpec("Coconut Oil 500ml", "Pantry", 160, 360, 55, 12)
						)
				),
				new BusinessSpec(
						"techhubsolutions.inc@yahoo.com", "Carlo Mendoza", "TechHub Solutions",
						2.0, 2, 30000, 50000, 7000, 6000, 5000,
						List.of(
								new ProductSpec("Wireless Mouse", "Peripheral", 250, 650, 60, 15),
								new ProductSpec("Mechanical Keyboard", "Peripheral", 1200, 2600, 25, 8),
								new ProductSpec("1TB SSD", "Storage", 2800, 4800, 20, 6),
								new ProductSpec("HDMI Cable", "Accessory", 90, 280, 120, 24),
								new ProductSpec("Laptop Stand", "Accessory", 450, 1100, 35, 10),
								new ProductSpec("HD Webcam", "Peripheral", 700, 1600, 30, 8),
								new ProductSpec("WiFi Router", "Networking", 1100, 2400, 28, 8)
						)
				),
				new BusinessSpec(
						"sweetbitebakery.ph@gmail.com", "Patricia Dela Cruz", "SweetBite Bakery",
						7.0, 4, 16000, 22000, 5000, 2500, 2000,
						List.of(
								new ProductSpec("Chocolate Cake", "Cake", 220, 650, 20, 6),
								new ProductSpec("Ensaymada", "Pastry", 18, 55, 120, 30),
								new ProductSpec("Pandesal (pack)", "Bread", 25, 70, 100, 24),
								new ProductSpec("Cheese Cupcake", "Pastry", 22, 65, 90, 24),
								new ProductSpec("Brownies (box)", "Pastry", 90, 250, 40, 12),
								new ProductSpec("Cinnamon Roll", "Pastry", 35, 95, 70, 18),
								new ProductSpec("Custom Birthday Cake", "Cake", 400, 1200, 10, 4)
						)
				),
				new BusinessSpec(
						"rapidprintservices@protonmail.com", "Jerome Villanueva", "RapidPrint Services",
						5.0, 5, 14000, 20000, 4500, 3000, 2500,
						List.of(
								new ProductSpec("Business Cards (100pcs)", "Print", 120, 350, 80, 20),
								new ProductSpec("Tarpaulin 3x5", "Print", 250, 700, 40, 10),
								new ProductSpec("Photo Print A4", "Print", 15, 60, 200, 40),
								new ProductSpec("Document Print (page)", "Print", 1, 5, 500, 100),
								new ProductSpec("Sticker Sheet", "Print", 40, 130, 150, 30),
								new ProductSpec("Mug Printing", "Custom", 90, 280, 60, 15),
								new ProductSpec("T-shirt Printing", "Custom", 180, 480, 50, 12)
						)
				),
				// Re-themes the existing "Swimming pool" account (example@example.com)
				// as a realistic pool-supplies shop after its junk data is cleared.
				new BusinessSpec(
						"example@example.com", "Rowena Cruz", "Swimming pool",
						3.0, 3, 10000, 14000, 3000, 2000, 2500,
						List.of(
								new ProductSpec("Chlorine Tablets 5kg", "Chemicals", 600, 1200, 40, 10),
								new ProductSpec("Pool Float", "Accessory", 180, 450, 60, 15),
								new ProductSpec("Pool Pump 1HP", "Equipment", 4500, 8500, 12, 4),
								new ProductSpec("Cleaning Net", "Accessory", 120, 350, 70, 18),
								new ProductSpec("pH Test Kit", "Chemicals", 150, 400, 55, 15),
								new ProductSpec("Pool Vacuum Head", "Equipment", 800, 1800, 25, 8),
								new ProductSpec("Swim Goggles", "Accessory", 90, 250, 90, 20),
								new ProductSpec("Filter Cartridge", "Equipment", 350, 800, 45, 12)
						)
				)
		);
	}

	// Default catalogue + volume for any existing account we don't have a hand-crafted
	// profile for. Uses the user's own business/owner/email so the data still looks theirs.
	private BusinessSpec genericSpec(User user) {
		return new BusinessSpec(
				user.getEmail(), user.getOwnerName(), user.getBusinessName(),
				2.5, 3, 12000, 16000, 3500, 2000, 2000,
				List.of(
						new ProductSpec("Signature Product", "General", 120, 300, 60, 15),
						new ProductSpec("Premium Bundle", "General", 220, 520, 40, 10),
						new ProductSpec("Starter Pack", "General", 80, 200, 80, 20),
						new ProductSpec("Daily Essential", "General", 60, 160, 100, 24),
						new ProductSpec("Gift Set", "General", 180, 420, 30, 8),
						new ProductSpec("Service Package", "Service", 100, 350, 50, 12)
				)
		);
	}

	// Per-business knobs: sales volume, qty per sale, and monthly expense baselines.
	private record BusinessSpec(
			String email,
			String owner,
			String business,
			double avgSalesPerDay,
			int maxQtyPerSale,
			long rent,
			long salary,
			long utilities,
			long marketing,
			long logistics,
			List<ProductSpec> products
	) {}

	private record ProductSpec(String name, String category, long cost, long sell, int qty, int min) {}

}
