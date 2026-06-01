package com.project.NexoraBackend.nexora.auth.security;

import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

// Bridges our User entity to Spring Security. The AuthenticationManager and the
// JWT filter call this to load a user (by email) as a UserDetails for auth checks.
@Service
@RequiredArgsConstructor
public class NexoraUserDetailsService implements UserDetailsService {

	private final UserRepository userRepository;

	// Look up the user by email and wrap it as NexoraUserDetails, or fail if absent.
	@Override
	public UserDetails loadUserByUsername(String email) {
		return userRepository.findByEmail(email)
				.map(NexoraUserDetails::new)
				.orElseThrow(() -> new UsernameNotFoundException("User not found"));
	}

}
