package com.harshbargude.jobportal.service;

import com.harshbargude.jobportal.dto.DashboardDto.EmployerDashboardDto;

public interface DashboardService {
    EmployerDashboardDto getEmployerDashboardSummary(String username);
}
