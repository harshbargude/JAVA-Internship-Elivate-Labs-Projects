package com.harshbargude.bookstore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

public class BookDtos {
	@Data
	public static class BookRequest {
		@NotBlank
		@Size(min = 1, max = 200)
		private String title;
		@NotBlank
		@Size(min = 10, max = 20)
		private String isbn;
		private BigDecimal price;
		private String description;
		private Long authorId;
	}

	@Data
	public static class BookCreateRequest {
		@NotBlank
		@Size(min = 1, max = 750)
		private String title;
		@NotNull
		private Long authorId;
		private Integer publicationYear;
		private String isbn;
		private String description;
		private BigDecimal priceUsd;
		private String coverImageUrl;
	}

	@Data
	public static class BookUpdateRequest {
		@NotBlank
		@Size(min = 1, max = 750)
		private String title;
		@NotNull
		private Long authorId;
		private Integer publicationYear;
		private String isbn;
		private String description;
		private BigDecimal priceUsd;
		private String coverImageUrl;
	}

	@Data
	public static class BookResponse {
		private Long id;
		private String title;
		private String isbn;
		private BigDecimal priceUsd;
		private String description;
		private Long authorId;
		private String authorName;
		private Integer publicationYear;
		private String coverImageUrl;
	}
} 