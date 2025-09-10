package com.harshbargude.bookstore.service;

import com.harshbargude.bookstore.entity.Book;
import com.harshbargude.bookstore.entity.Author;
import com.harshbargude.bookstore.dto.BookDtos.BookCreateRequest;
import com.harshbargude.bookstore.dto.BookDtos.BookUpdateRequest;
import com.harshbargude.bookstore.repository.BookRepository;
import com.harshbargude.bookstore.repository.AuthorRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class BookService {
	private final BookRepository bookRepository;
	private final AuthorRepository authorRepository;

	public BookService(BookRepository bookRepository, AuthorRepository authorRepository) {
		this.bookRepository = bookRepository;
		this.authorRepository = authorRepository;
	}

	public Page<Book> list(String query, String by, int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		if (query == null || query.isBlank()) {
			return bookRepository.findAll(pageable);
		}
		if ("author".equalsIgnoreCase(by)) {
			return bookRepository.findByAuthor_NameContainingIgnoreCase(query, pageable);
		}
		return bookRepository.findByTitleContainingIgnoreCase(query, pageable);
	}

	public Optional<Book> get(Long id) {
		return bookRepository.findById(id);
	}

	public Book createFromRequest(BookCreateRequest request) {
		Author author = authorRepository.findById(request.getAuthorId())
				.orElseThrow();
		Book book = new Book();
		book.setTitle(request.getTitle());
		book.setAuthor(author);
		book.setPublicationYear(request.getPublicationYear());
		book.setIsbn(request.getIsbn());
		book.setDescription(request.getDescription());
		book.setPriceUsd(request.getPriceUsd());
		book.setCoverImageUrl(request.getCoverImageUrl());
		return bookRepository.save(book);
	}

	public Book update(Long id, BookUpdateRequest updated) {
		Book existing = bookRepository.findById(id).orElseThrow();
		Author author = authorRepository.findById(updated.getAuthorId())
				.orElseThrow();
		existing.setAuthor(author);
		existing.setTitle(updated.getTitle());
		existing.setPublicationYear(updated.getPublicationYear());
		existing.setIsbn(updated.getIsbn());
		existing.setDescription(updated.getDescription());
		existing.setPriceUsd(updated.getPriceUsd());
		existing.setCoverImageUrl(updated.getCoverImageUrl());
		return bookRepository.save(existing);
	}

	public void delete(Long id) {
		bookRepository.deleteById(id);
	}
} 