package com.harshbargude.jobportal.dto;

import lombok.AllArgsConstructor;

@AllArgsConstructor
public class JwtResponse {
	private final String token;
	private final String type = "Bearer";

	
	public String getToken() {
		return token;
	}

} 