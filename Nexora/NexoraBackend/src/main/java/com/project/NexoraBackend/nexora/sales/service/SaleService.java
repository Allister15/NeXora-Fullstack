package com.project.NexoraBackend.nexora.sales.service;

import com.project.NexoraBackend.nexora.sales.dto.CreateSaleRequest;
import com.project.NexoraBackend.nexora.sales.dto.SaleResponse;

import java.util.List;

public interface SaleService {

	List<SaleResponse> listSales();

	SaleResponse recordSale(CreateSaleRequest request);

}
