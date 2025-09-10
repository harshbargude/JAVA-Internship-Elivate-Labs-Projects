package com.harshbargude.bookstore.config;

import com.harshbargude.bookstore.entity.Role;
import com.harshbargude.bookstore.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {
	private final RoleRepository roleRepository;

	@Override
	public void run(ApplicationArguments args) {
		// System.out.println("DataInitializer: Starting role initialization...");
		ensureRoleExists("ROLE_USER");
		ensureRoleExists("ROLE_ADMIN");
		
		// Debug: List all existing roles
		// System.out.println("DataInitializer: All roles in database:");
		roleRepository.findAll().forEach(role -> 
			System.out.println("  - Role ID: " + role.getId() + ", Name: " + role.getName())
		);
	}

	private void ensureRoleExists(String name) {
		if (!roleRepository.existsByName(name)) {
			Role role = new Role();
			role.setName(name);
			Role savedRole = roleRepository.save(role);
			System.out.println("DataInitializer: Created new role: " + savedRole.getName() + " (ID: " + savedRole.getId() + ")");
		} else {
			System.out.println("DataInitializer: Role already exists: " + name);
		}
	}
} 