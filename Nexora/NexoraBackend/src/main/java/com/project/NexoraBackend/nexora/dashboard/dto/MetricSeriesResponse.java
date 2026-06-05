package com.project.NexoraBackend.nexora.dashboard.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Extensible time-series shape used by multi-line charts on the dashboard.
 * Each {@link MetricSeries} is one line — adding a third (e.g. "Expenses") is
 * a server-side change only: the consuming chart iterates {@code series} and
 * renders one line per entry, so the chart component never has to change to
 * accept a new metric (OCP).
 */
public record MetricSeriesResponse(
		List<String> categories,
		List<MetricSeries> series
) {

	public record MetricSeries(
			String key,
			String label,
			List<BigDecimal> values
	) {
	}

}
