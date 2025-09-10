package com.harshbargude.jobportal.controller;

import com.harshbargude.jobportal.dto.AuthDtos.AuthResponse;
import com.harshbargude.jobportal.dto.AuthDtos.LoginRequest;
import com.harshbargude.jobportal.dto.AuthDtos.RegisterRequest;
import com.harshbargude.jobportal.dto.UserDto.CreateUserResponce;
import com.harshbargude.jobportal.entity.User;
import com.harshbargude.jobportal.dto.UserDto;
import com.harshbargude.jobportal.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService authService;

    @Autowired
    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request, org.springframework.validation.BindingResult bindingResult){
        if (bindingResult.hasErrors()) {
            return ResponseEntity.badRequest().body(bindingResult.getAllErrors());
        }

        try {
            User created = authService.register(request);
            CreateUserResponce dto = new CreateUserResponce();
            dto.setId(created.getId());
            dto.setUsername(created.getUsername());
            dto.setEmail(created.getEmail());
            dto.setActive(created.isActive());
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(java.util.Collections.singletonMap("error", ex.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request){
        AuthResponse token = authService.login(request);
        return ResponseEntity.ok(token);
    }
}
