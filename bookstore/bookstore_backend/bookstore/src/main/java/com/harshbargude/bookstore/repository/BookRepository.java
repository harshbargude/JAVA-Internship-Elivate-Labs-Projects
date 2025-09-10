package com.harshbargude.bookstore.repository;

import com.harshbargude.bookstore.entity.Book;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {
	Page<Book> findByTitleContainingIgnoreCase(String title, Pageable pageable);
	Page<Book> findByAuthor_NameContainingIgnoreCase(String authorName, Pageable pageable);
}