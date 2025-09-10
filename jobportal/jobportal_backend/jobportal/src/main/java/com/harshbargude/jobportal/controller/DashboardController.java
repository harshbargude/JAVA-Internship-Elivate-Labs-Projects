package com.harshbargude.jobportal.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.harshbargude.jobportal.dto.DashboardDto.EmployerDashboardDto;
import com.harshbargude.jobportal.service.DashboardService;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/employer")
    public ResponseEntity<EmployerDashboardDto> getEmployerDashboard() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = authentication.getName();

        EmployerDashboardDto dashboardData = dashboardService.getEmployerDashboardSummary(currentUsername);
        return ResponseEntity.ok(dashboardData);
    }
}
