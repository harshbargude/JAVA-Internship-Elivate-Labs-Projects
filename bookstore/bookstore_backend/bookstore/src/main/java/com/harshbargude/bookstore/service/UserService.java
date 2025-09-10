package com.harshbargude.bookstore.service;

import com.harshbargude.bookstore.dto.RegisterRequest;
import com.harshbargude.bookstore.entity.Role;
import com.harshbargude.bookstore.entity.User;
import com.harshbargude.bookstore.repository.RoleRepository;
import com.harshbargude.bookstore.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
	private final UserRepository userRepository;
	private final RoleRepository roleRepository;
	private final PasswordEncoder passwordEncoder;

	public UserService(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.roleRepository = roleRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Transactional
	public User registerUser(RegisterRequest request, boolean asAdmin) {
		if (userRepository.existsByUsername(request.getUsername())) {
			throw new IllegalArgumentException("Username already exists");
		}
		if (userRepository.existsByEmail(request.getEmail())) {
			throw new IllegalArgumentException("Email already exists");
		}
		User user = new User();
		user.setUsername(request.getUsername());
		user.setEmail(request.getEmail());
		user.setPassword(passwordEncoder.encode(request.getPassword()));

		String roleName;
		if(asAdmin){
			roleName = "ROLE_ADMIN";
		}
		else{
			roleName = "ROLE_USER";
		}
		Role role = roleRepository.findByName(roleName)
				.orElseThrow(() -> new IllegalStateException("Role not found: " + roleName));
		user.addRole(role);
		return userRepository.save(user);
	}
} 