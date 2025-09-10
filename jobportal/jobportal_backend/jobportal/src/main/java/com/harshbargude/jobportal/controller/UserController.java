package com.harshbargude.jobportal.controller;

import com.harshbargude.jobportal.dto.UserDto.CreateUserRequest;
import com.harshbargude.jobportal.dto.UserDto.UpdateUserRequestResponce;
import com.harshbargude.jobportal.entity.User;
import com.harshbargude.jobportal.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

	private final UserService userService;

	@Autowired
	public UserController(UserService userService) {
		this.userService = userService;
	}

	@GetMapping
	public List<User> list() {
		return userService.findAll();
	}

	@GetMapping("/{id}")
	public ResponseEntity<User> get(@PathVariable Long id) {
		Optional<User> u = userService.findById(id);
		return u.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
	}

	@PostMapping
	public ResponseEntity<User> create(@Valid @RequestBody CreateUserRequest dto) {
		User created = userService.create(dto);
		return ResponseEntity.ok(created);
	}

	@PutMapping("/{id}")
	public ResponseEntity<User> update(@PathVariable Long id, @Valid @RequestBody UpdateUserRequestResponce dto) {
		Optional<User> updated = userService.update(id, dto);
		return updated.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		boolean deleted = userService.delete(id);
		if (deleted) return ResponseEntity.noContent().build();
		return ResponseEntity.notFound().build();
	}
}
