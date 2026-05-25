package com.project.NexoraBackend.nexora.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProductRequest(
		@NotBlank(message = "Name is required")
		@Size(max = 120, message = "Name must be at most 120 characters")
		String name,

		@NotBlank(message = "SKU is required")
		@Size(max = 64, message = "SKU must be at most 64 characters")
		String sku,

		@DecimalMin(value = "0.0001", message = "Cost price must be greater than zero")
		BigDecimal costPrice,

		@DecimalMin(value = "0.0001", message = "Selling price must be greater than zero")
		BigDecimal sellingPrice,

		@Min(value = 0, message = "Quantity must be zero or greater")
		int quantity,

		@Min(value = 0, message = "Minimum threshold must be zero or greater")
		int minimumThreshold,

		@Size(max = 80, message = "Category must be at most 80 characters")
		String category,

		@Size(max = 2000, message = "Description must be at most 2000 characters")
		String description
) {
}
