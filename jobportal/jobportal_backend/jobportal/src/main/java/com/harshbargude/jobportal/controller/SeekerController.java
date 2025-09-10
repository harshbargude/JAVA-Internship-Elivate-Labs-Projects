package com.harshbargude.jobportal.controller;

import com.harshbargude.jobportal.dto.SeekerDto.*;
import com.harshbargude.jobportal.service.SeekerService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/seekers")
public class SeekerController {

    private final SeekerService seekerService;

    public SeekerController(SeekerService seekerService) {
        this.seekerService = seekerService;
    }

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication.getName();
    }

    @GetMapping("/me")
    public ResponseEntity<SeekerProfileResponse> getMyProfile() {
        return ResponseEntity.ok(seekerService.getSeekerProfile(getCurrentUsername()));
    }

    @PutMapping("/me")
    public ResponseEntity<SeekerProfileResponse> updateMyProfile(@RequestBody UpdateSeekerProfileRequest request) {
        return ResponseEntity.ok(seekerService.updateSeekerProfile(getCurrentUsername(), request));
    }

}