package com.harshbargude.jobportal.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

public class DashboardDto {

    // Main DTO for the entire dashboard response
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmployerDashboardDto {
        private DashboardStatsDto stats;
        private List<RecentApplicationDto> recentApplications;
        private List<SimpleJobDto> activeJobs;
    }

    // DTO for the "at-a-glance" statistics cards
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DashboardStatsDto {
        private long activeJobs;
        private long totalApplicants;
        private long newToday;
    }

    // DTO for the recent applications list, containing only necessary fields
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentApplicationDto {
        private Long id;
        private LocalDateTime applicationDate;
        private String seekerFullName;
        private String jobTitle;
    }
    
    // DTO for the active jobs list, keeping it lightweight
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SimpleJobDto {
        private Long id;
        private String title;
        private String location;
    }
}