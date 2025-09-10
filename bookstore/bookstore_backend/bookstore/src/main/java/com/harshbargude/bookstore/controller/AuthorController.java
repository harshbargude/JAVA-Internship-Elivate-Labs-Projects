package com.harshbargude.bookstore.controller;

import com.harshbargude.bookstore.entity.Author;
import com.harshbargude.bookstore.service.AuthorService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/authors")
public class AuthorController {
	private final AuthorService authorService;

	public AuthorController(AuthorService authorService) {
		this.authorService = authorService;
	}

	@GetMapping
	public Page<Author> list(@RequestParam(value = "q", required = false) String q,
						 @RequestParam(value = "page", defaultValue = "0") int page,
						 @RequestParam(value = "size", defaultValue = "10") int size) {
		return authorService.list(q, page, size);
	}

	@GetMapping("/{id}")
	public ResponseEntity<Author> get(@PathVariable Long id) {
		return ResponseEntity.ok(authorService.get(id));
	}

	@PreAuthorize("hasRole('ADMIN')")
	@PostMapping
	public ResponseEntity<Author> create(@Valid @RequestBody Author author) {
		return ResponseEntity.ok(authorService.create(author));
	}

	@PreAuthorize("hasRole('ADMIN')")
	@PutMapping("/{id}")
	public ResponseEntity<Author> update(@PathVariable Long id, @Valid @RequestBody Author author) {
		return ResponseEntity.ok(authorService.update(id, author));
	}

	@PreAuthorize("hasRole('ADMIN')")
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		authorService.delete(id);
		return ResponseEntity.noContent().build();
	}
} 