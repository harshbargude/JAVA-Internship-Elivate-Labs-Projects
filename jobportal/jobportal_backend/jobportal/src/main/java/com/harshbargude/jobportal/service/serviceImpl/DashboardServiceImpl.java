package com.harshbargude.jobportal.service.serviceImpl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harshbargude.jobportal.dto.DashboardDto.DashboardStatsDto;
import com.harshbargude.jobportal.dto.DashboardDto.EmployerDashboardDto;
import com.harshbargude.jobportal.dto.DashboardDto.RecentApplicationDto;
import com.harshbargude.jobportal.dto.DashboardDto.SimpleJobDto;
import com.harshbargude.jobportal.entity.Employer;
import com.harshbargude.jobportal.repository.ApplicationRepo;
import com.harshbargude.jobportal.repository.EmployerRepo;
import com.harshbargude.jobportal.repository.JobRepo;
import com.harshbargude.jobportal.service.DashboardService;

import jakarta.persistence.EntityNotFoundException;

@Service
public class DashboardServiceImpl implements DashboardService {
    private final EmployerRepo employerRepo;
    private final JobRepo jobRepo;
    private final ApplicationRepo applicationRepo;

    public DashboardServiceImpl(EmployerRepo employerRepo, JobRepo jobRepo, ApplicationRepo applicationRepo) {
        this.employerRepo = employerRepo;
        this.jobRepo = jobRepo;
        this.applicationRepo = applicationRepo;
    }

    @Override
    @Transactional(readOnly = true)
    public EmployerDashboardDto getEmployerDashboardSummary(String username) {
        // 1. Find the employer associated with the logged-in user
        Employer employer = employerRepo.findByEmployer_Username(username)
                .orElseThrow(() -> new EntityNotFoundException("Employer not found for username: " + username));
        Long employerId = employer.getId();

        // 2. Calculate Statistics
        long activeJobsCount = jobRepo.countByEmployerIdAndActiveTrue(employerId);
        long totalApplicantsCount = applicationRepo.countByJob_Employer_Id(employerId);
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        long newTodayCount = applicationRepo.countByJob_Employer_IdAndAppliedAtAfter(employerId, startOfToday);

        DashboardStatsDto stats = new DashboardStatsDto(activeJobsCount, totalApplicantsCount, newTodayCount);

        // 3. Fetch Recent Applications and map to DTOs
        var recentApplications = applicationRepo.findTop5ByJob_Employer_IdOrderByAppliedAtDesc(employerId)
                .stream()
                .map(app -> new RecentApplicationDto(
                        app.getId(),
                        app.getAppliedAt(),
                        app.getSeeker().getFullName(),
                        app.getJob().getTitle()))
                .collect(Collectors.toList());

        // 4. Fetch Active Jobs and map to DTOs
        var activeJobs = jobRepo.findByEmployerIdAndActiveTrue(employerId)
                .stream()
                .map(job -> new SimpleJobDto(
                        job.getId(),
                        job.getTitle(),
                        job.getLocation()))
                .collect(Collectors.toList());

        // 5. Assemble the final Dashboard DTO
        return new EmployerDashboardDto(stats, recentApplications, activeJobs);
    }

}
