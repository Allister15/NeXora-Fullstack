package com.project.NexoraBackend.nexora.sales.mapper;

import com.project.NexoraBackend.nexora.sales.dto.SaleResponse;
import com.project.NexoraBackend.nexora.sales.entity.SaleTransaction;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class SaleMapper {

	public SaleResponse toResponse(SaleTransaction sale, BigDecimal sellingPrice) {
		return new SaleResponse(
				sale.getId(),
				sale.getDate(),
				sale.getProduct().getId(),
				sale.getProduct().getName(),
				sale.getProduct().getSku(),
				sale.getQuantity(),
				sellingPrice,
				sale.getRevenue(),
				sale.getTaxAmount(),
				sale.getTaxRateApplied(),
				sale.getProfit(),
				sale.getCreatedAt()
		);
	}

}
