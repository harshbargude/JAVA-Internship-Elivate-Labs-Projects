package com.harshbargude.bookstore.controller;

import com.harshbargude.bookstore.dto.JwtResponse;
import com.harshbargude.bookstore.dto.LoginRequest;
import com.harshbargude.bookstore.dto.RegisterRequest;
import com.harshbargude.bookstore.entity.User;
import com.harshbargude.bookstore.security.JwtService;
import com.harshbargude.bookstore.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
	private final AuthenticationManager authenticationManager;
	private final JwtService jwtService;
	private final UserService userService;

	public AuthController(AuthenticationManager authenticationManager, JwtService jwtService, UserService userService) {
		this.authenticationManager = authenticationManager;
		this.jwtService = jwtService;
		this.userService = userService;
	}
	
	@PostMapping("/register")
	public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
		User user = userService.registerUser(request, false);
		return ResponseEntity.ok("Registered user: " + user.getUsername());
	}

	@PostMapping("/register/admin")
	public ResponseEntity<?> registerAdmin(@Valid @RequestBody RegisterRequest request) {
		User user = userService.registerUser(request, true);
		return ResponseEntity.ok("Registered admin user: " + user.getUsername());
	}

	@PostMapping("/login")
	public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest request) {
		// System.out.println(request);
		// System.out.println("I am running!***************************");
		Authentication authentication = authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(request.getUsernameOrEmail(), request.getPassword())
		);
		SecurityContextHolder.getContext().setAuthentication(authentication);
		String token = jwtService.generateToken((org.springframework.security.core.userdetails.User) authentication.getPrincipal());
		return ResponseEntity.ok(new JwtResponse(token));
	}

	@GetMapping("/me")
	public ResponseEntity<?> getCurrentUser() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		if (authentication != null && authentication.isAuthenticated()) {
			return ResponseEntity.ok(Map.of(
				"username", authentication.getName(),
				"authorities", authentication.getAuthorities().stream()
					.map(Object::toString)
					.collect(java.util.stream.Collectors.toList()),
				"principal", authentication.getPrincipal().getClass().getSimpleName()
			));
		}
		return ResponseEntity.ok("Not authenticated");
	}


} 