package com.project.NexoraBackend.nexora.inventory.mapper;

import com.project.NexoraBackend.nexora.inventory.dto.ProductResponse;
import com.project.NexoraBackend.nexora.inventory.entity.Product;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

	public ProductResponse toResponse(Product product) {
		return new ProductResponse(
				product.getId(),
				product.getName(),
				product.getSku(),
				product.getCostPrice(),
				product.getSellingPrice(),
				product.getQuantity(),
				product.getMinimumThreshold(),
				product.getCategory(),
				product.getDescription(),
				product.isLowStock(),
				product.calculateInventoryValue(),
				product.getCreatedAt(),
				product.getUpdatedAt()
		);
	}

}
