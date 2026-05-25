package com.project.NexoraBackend.nexora.auth.security;

import com.project.NexoraBackend.nexora.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NexoraUserDetailsService implements UserDetailsService {

	private final UserRepository userRepository;

	@Override
	public UserDetails loadUserByUsername(String email) {
		return userRepository.findByEmail(email)
				.map(NexoraUserDetails::new)
				.orElseThrow(() -> new UsernameNotFoundException("User not found"));
	}

}
