package com.project.NexoraBackend.nexora.sales.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.project.NexoraBackend.nexora.sales.dto.CreateSaleRequest;
import com.project.NexoraBackend.nexora.sales.dto.SaleResponse;
import com.project.NexoraBackend.nexora.sales.service.SaleService;
import com.project.NexoraBackend.nexora.shared.dto.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sales")
@RequiredArgsConstructor
public class SaleController {

	private final SaleService saleService;

	@GetMapping
	public ApiResponse<List<SaleResponse>> listSales() {
		return ApiResponse.ok(saleService.listSales());
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ApiResponse<SaleResponse> recordSale(@Valid @RequestBody CreateSaleRequest request) {
		return ApiResponse.ok("Sale recorded", saleService.recordSale(request));
	}

}
