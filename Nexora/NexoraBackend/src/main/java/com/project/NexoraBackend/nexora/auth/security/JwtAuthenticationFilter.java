package com.project.NexoraBackend.nexora.auth.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

// Runs once per request before the controllers. If a valid "Bearer" access token
// is present, it loads the user and puts an authenticated principal into Spring
// Security's context; otherwise the request proceeds unauthenticated.
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

	private final JwtService jwtService;
	private final NexoraUserDetailsService userDetailsService;

	@Override
	protected void doFilterInternal(
			@NonNull HttpServletRequest request,
			@NonNull HttpServletResponse response,
			@NonNull FilterChain filterChain
	) throws ServletException, IOException {
		String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);

		// No Bearer header → not an authenticated call; let the chain continue.
		if (authHeader == null || !authHeader.startsWith("Bearer ")) {
			filterChain.doFilter(request, response);
			return;
		}

		String token = authHeader.substring(7); // strip "Bearer "

		// Validate the access token and load the user, but skip if already authenticated.
		if (jwtService.isTokenValid(token, JwtTokenType.ACCESS)
				&& SecurityContextHolder.getContext().getAuthentication() == null) {
			String email = jwtService.extractEmail(token);
			UserDetails userDetails = userDetailsService.loadUserByUsername(email);

			// Reject if the account is disabled or the token's id/role no longer
			// match the current DB record (e.g. role changed after issuing).
			if (!userDetails.isEnabled() || !tokenMatchesAccount(token, userDetails)) {
				filterChain.doFilter(request, response);
				return;
			}

			var authentication = new UsernamePasswordAuthenticationToken(
					userDetails,
					null,
					userDetails.getAuthorities()
			);
			authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
			SecurityContextHolder.getContext().setAuthentication(authentication);
		}

		filterChain.doFilter(request, response);
	}

	private boolean tokenMatchesAccount(String token, UserDetails userDetails) {
		if (!(userDetails instanceof NexoraUserDetails details)) {
			return false;
		}
		try {
			return details.getId().equals(jwtService.extractUserId(token))
					&& details.getRole() == jwtService.extractRole(token);
		}
		catch (RuntimeException ex) {
			return false;
		}
	}

}
