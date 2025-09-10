package com.harshbargude.bookstore.service;

import com.harshbargude.bookstore.entity.User;
import com.harshbargude.bookstore.repository.UserRepository;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.stream.Collectors;

@Service
public class CustomUserDetailsService implements UserDetailsService {
	private final UserRepository userRepository;

	public CustomUserDetailsService(UserRepository userRepository) {
		this.userRepository = userRepository;
	}

	@Override
	public UserDetails loadUserByUsername(String usernameOrEmail) throws UsernameNotFoundException {
		User user = userRepository.findByUsername(usernameOrEmail)
				.orElseGet(() -> userRepository.findByEmail(usernameOrEmail)
						.orElseThrow(() -> new UsernameNotFoundException("User not found: " + usernameOrEmail)));

		System.out.println("Loading user: " + user.getUsername());
		System.out.println("User roles from DB: " + user.getRoles().stream().map(role -> role.getName()).collect(Collectors.toList()));

		Set<GrantedAuthority> authorities = user.getRoles().stream()
				.map(role -> {
					// Ensure role name starts with ROLE_ prefix for Spring Security
					String roleName = role.getName();
					if (!roleName.startsWith("ROLE_")) {
						roleName = "ROLE_" + roleName;
					}
					System.out.println("Creating authority: " + roleName);
					return new SimpleGrantedAuthority(roleName);
				})
				.collect(Collectors.toSet());

		System.out.println("Final authorities: " + authorities.stream().map(Object::toString).collect(Collectors.toList()));

		return new org.springframework.security.core.userdetails.User(
				user.getUsername(),
				user.getPassword(),
				authorities
		);
	}
} 