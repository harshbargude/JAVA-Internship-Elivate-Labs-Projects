package com.harshbargude.bookstore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class AuthorDtos {
	@Data
	public static class AuthorRequest {
		@NotBlank
		@Size(min = 2, max = 100)
		private String name;
		private String bio;
	}

	@Data
	public static class AuthorResponse {
		private Long id;
		private String name;
		private String bio;
	}
} 