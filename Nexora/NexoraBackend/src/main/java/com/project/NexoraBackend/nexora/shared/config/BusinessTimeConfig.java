package com.project.NexoraBackend.nexora.shared.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

/**
 * Centralises the application's notion of "today". All period-boundary
 * calculations (Today / This Week / This Month / This Year cards, daily trend
 * horizon, leaderboard scoring windows) must derive their current date from
 * this {@link Clock} — never from {@code LocalDate.now()} — so the calendar
 * boundaries roll over at the user's local midnight rather than at the JVM
 * default zone's midnight.
 *
 * <p>The JVM default zone is UTC on Railway containers, while the business
 * operates in Asia/Manila (UTC+8), so using {@code LocalDate.now()} would
 * lag user-local midnight by 8 hours.
 */
@Configuration
@EnableConfigurationProperties(BusinessTimeConfig.Props.class)
public class BusinessTimeConfig {

	/** A clock fixed to the configured business time zone. */
	@Bean
	public Clock businessClock(Props props) {
		return Clock.system(props.zoneId());
	}

	@ConfigurationProperties(prefix = "nexora.business")
	public record Props(String timezone) {

		public ZoneId zoneId() {
			if (timezone == null || timezone.isBlank()) {
				return ZoneId.of("Asia/Manila");
			}
			return ZoneId.of(timezone);
		}

	}

}
