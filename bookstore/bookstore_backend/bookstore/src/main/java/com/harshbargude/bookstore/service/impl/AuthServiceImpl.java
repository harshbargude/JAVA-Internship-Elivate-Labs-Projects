package com.harshbargude.bookstore.service.impl;

import com.harshbargude.bookstore.dto.AuthDtos;
import com.harshbargude.bookstore.entity.Role;
import com.harshbargude.bookstore.entity.User;
import com.harshbargude.bookstore.repository.RoleRepository;
import com.harshbargude.bookstore.repository.UserRepository;
import com.harshbargude.bookstore.security.JwtService;
import com.harshbargude.bookstore.service.AuthService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
	private final AuthenticationManager authenticationManager;
	private final JwtService jwtService;
	private final PasswordEncoder passwordEncoder;
	private final UserRepository userRepository;
	private final RoleRepository roleRepository;

	@Override
	public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
		authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));
		String token = jwtService.generateToken(request.getUsername());
		return new AuthDtos.AuthResponse(token);
	}

	@Override
	@Transactional
	public void register(AuthDtos.RegisterRequest request) {
		if (userRepository.existsByUsername(request.getUsername())) {
			throw new IllegalArgumentException("Username already taken");
		}
		if (userRepository.existsByEmail(request.getEmail())) {
			throw new IllegalArgumentException("Email already in use");
		}
		User user = new User();
		user.setUsername(request.getUsername());
		user.setEmail(request.getEmail());
		user.setPassword(passwordEncoder.encode(request.getPassword()));
		Set<Role> roles = new HashSet<>();
		if (request.getRoles() != null && !request.getRoles().isEmpty()) {
			for (String roleName : request.getRoles()) {
				Role role = roleRepository.findByName(roleName)
						.orElseThrow(() -> new IllegalArgumentException("Role not found: " + roleName));
				roles.add(role);
			}
		} else {
			Role userRole = roleRepository.findByName("ROLE_USER")
					.orElseThrow(() -> new IllegalStateException("Default role ROLE_USER not found"));
			roles.add(userRole);
		}
		user.setRoles(roles);
		userRepository.save(user);
	}
}