package com.harshbargude.bookstore.service;

import com.harshbargude.bookstore.dto.AuthDtos;

public interface AuthService {
	AuthDtos.AuthResponse login(AuthDtos.LoginRequest request);
	void register(AuthDtos.RegisterRequest request);
} 