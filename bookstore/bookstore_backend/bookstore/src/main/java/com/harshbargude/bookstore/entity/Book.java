package com.harshbargude.bookstore.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "books", indexes = {
		@Index(name = "idx_books_title", columnList = "title")
})
public class Book {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotBlank
	@Column(name = "title", nullable = false, length = 750)
	private String title;

	@ManyToOne(fetch = FetchType.EAGER)
	@JoinColumn(name = "author_id", nullable = false)
	private Author author;

	@Column(name = "publication_year")
	private Integer publicationYear;

	@Column(name = "isbn", unique = true, length = 13)
	private String isbn;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;

	@Column(name = "price_usd", precision = 10, scale = 2)
	private BigDecimal priceUsd;

	@Column(name = "cover_image_url", columnDefinition = "TEXT")
	private String coverImageUrl;
}