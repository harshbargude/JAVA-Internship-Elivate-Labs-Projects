package com.harshbargude.bookstore.repository;

import com.harshbargude.bookstore.entity.Author;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuthorRepository extends JpaRepository<Author, Long> {
	Page<Author> findByNameContainingIgnoreCase(String name, Pageable pageable);
} 