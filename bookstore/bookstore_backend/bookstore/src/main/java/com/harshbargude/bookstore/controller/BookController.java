package com.harshbargude.bookstore.controller;

import com.harshbargude.bookstore.entity.Book;
import com.harshbargude.bookstore.dto.BookDtos;
import com.harshbargude.bookstore.dto.BookDtos.BookCreateRequest;
import com.harshbargude.bookstore.dto.BookDtos.BookUpdateRequest;
import com.harshbargude.bookstore.service.BookService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/books")
public class BookController {
	private final BookService bookService;

	public BookController(BookService bookService) {
		this.bookService = bookService;
	}

	@GetMapping
	public Page<Book> list(@RequestParam(value = "q", required = false) String query,
						 @RequestParam(value = "by", required = false, defaultValue = "title") String by,
						 @RequestParam(value = "page", defaultValue = "0") int page,
						 @RequestParam(value = "size", defaultValue = "10") int size) {
		return bookService.list(query, by, page, size);
	}

	@GetMapping("/{id}")
	public ResponseEntity<Book> get(@PathVariable Long id) {
		return bookService.get(id)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}

	@GetMapping("/test-auth")
	public ResponseEntity<?> testAuth() {
		// Debug: Check current user's authorities
		org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
		return ResponseEntity.ok(Map.of(
			"username", auth.getName().toString(),
			"authorities", auth.getAuthorities().stream().map(Object::toString).collect(java.util.stream.Collectors.toList()),
			"isAuthenticated", auth.isAuthenticated()
		));
	}

	@PreAuthorize("hasRole('ADMIN')")
	@PostMapping
	public ResponseEntity<Book> create(@Valid @RequestBody BookCreateRequest request) {
		// Debug: Check current user's authorities
		org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
		System.out.println("Current user: " + auth.getName());
		System.out.println("Current authorities: " + auth.getAuthorities());
		System.out.println("Is authenticated: " + auth.isAuthenticated());
		
		return ResponseEntity.ok(bookService.createFromRequest(request));
	}

	@PreAuthorize("hasRole('ADMIN')")
	@PutMapping("/{id}")
	public ResponseEntity<Book> update(@PathVariable Long id, @Valid @RequestBody BookUpdateRequest book) {
		return ResponseEntity.ok(bookService.update(id, book));
	}

	@PreAuthorize("hasRole('ADMIN')")
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		bookService.delete(id);
		return ResponseEntity.noContent().build();
	}
} 