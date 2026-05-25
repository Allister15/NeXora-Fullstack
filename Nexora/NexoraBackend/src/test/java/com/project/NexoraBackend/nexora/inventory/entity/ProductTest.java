package com.project.NexoraBackend.nexora.inventory.entity;

import com.project.NexoraBackend.nexora.auth.entity.User;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import com.project.NexoraBackend.nexora.shared.exception.BusinessRuleException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ProductTest {

	@Test
	void reduceStock_updatesQuantity() {
		Product product = sampleProduct(10, 2);

		product.reduceStock(3);

		assertEquals(7, product.getQuantity());
	}

	@Test
	void reduceStock_throwsWhenInsufficientStock() {
		Product product = sampleProduct(2, 5);

		assertThrows(BusinessRuleException.class, () -> product.reduceStock(3));
	}

	@Test
	void isLowStock_whenBelowThreshold() {
		Product product = sampleProduct(1, 5);

		assertTrue(product.isLowStock());
	}

	@Test
	void calculateInventoryValue_usesCostTimesQuantity() {
		Product product = sampleProduct(4, 1);

		assertEquals(0, new BigDecimal("400").compareTo(product.calculateInventoryValue()));
	}

	private Product sampleProduct(int quantity, int minimumThreshold) {
		User user = new User("test@nexora.com", "hash", "Owner", "Business");
		return new Product(
				user,
				"Widget",
				"SKU-1",
				new BigDecimal("100"),
				new BigDecimal("150"),
				quantity,
				minimumThreshold,
				"General",
				"Test product"
		);
	}

}
