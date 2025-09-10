package com.harshbargude.bookstore.service;

import com.harshbargude.bookstore.entity.Author;
import com.harshbargude.bookstore.repository.AuthorRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class AuthorService {
	private final AuthorRepository authorRepository;

	public AuthorService(AuthorRepository authorRepository) {
		this.authorRepository = authorRepository;
	}

	public Page<Author> list(String q, int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		if (q == null || q.isBlank()) return authorRepository.findAll(pageable);
		return authorRepository.findByNameContainingIgnoreCase(q, pageable);
	}

	public Author get(Long id) {
		return authorRepository.findById(id).orElseThrow();
	}

	public Author create(Author author) {
		return authorRepository.save(author);
	}

	public Author update(Long id, Author updated) {
		Author existing = authorRepository.findById(id).orElseThrow();
		existing.setName(updated.getName());
		existing.setBio(updated.getBio());
		return authorRepository.save(existing);
	}

	public void delete(Long id) {
		authorRepository.deleteById(id);
	}
} 