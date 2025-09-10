package com.harshbargude.jobportal.service;

import com.harshbargude.jobportal.dto.AuthDtos.RegisterRequest;
import com.harshbargude.jobportal.dto.AuthDtos.AuthResponse;
import com.harshbargude.jobportal.dto.AuthDtos.LoginRequest;
import com.harshbargude.jobportal.entity.User;

public interface AuthService {
    User register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}
