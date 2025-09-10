package com.harshbargude.jobportal.service.serviceImpl;

import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.harshbargude.jobportal.dto.ApplicationDto.ApplicationRequest;
import com.harshbargude.jobportal.entity.Application;
import com.harshbargude.jobportal.entity.Job;
import com.harshbargude.jobportal.entity.SeekerProfile;
import com.harshbargude.jobportal.entity.User;
import com.harshbargude.jobportal.enums.ApplicationStatus;
import com.harshbargude.jobportal.repository.ApplicationRepo;
import com.harshbargude.jobportal.repository.JobRepo;
import com.harshbargude.jobportal.repository.UserRepo;
import com.harshbargude.jobportal.service.ApplicationService;

@Service
public class ApplicationServiceImpl implements ApplicationService {

    private final JobRepo jobRepo;
    private final UserRepo userRepo;
    private final ApplicationRepo applicationRepo;

    public ApplicationServiceImpl(JobRepo theJobRepo, UserRepo theUserRepo, ApplicationRepo theApplicationRepo) {
        this.jobRepo = theJobRepo;
        this.userRepo = theUserRepo;
        this.applicationRepo = theApplicationRepo;
    }

    @Override
    public Page<Application> listApplications(String query, String by, int page, int size) {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;
        if (username == null) {
            throw new IllegalStateException("Not authenticated");
        }
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
        return applicationRepo.findBySeeker_User_Username(username, pageable);
    }

    // I am here application Service Impl TADA
    @Override
    public void applyForJob(Long id, ApplicationRequest applicationRequest) {
        Job theJob = jobRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Job not found with id: " + id));
        Application application = new Application();
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;
        if (username == null) {
            throw new IllegalStateException("Not authenticated");
        }
        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("No user with username:" + username));
        // prevent duplicate applications
        if (applicationRepo.existsByJob_IdAndSeeker_User_Username(id, username)) {
            throw new IllegalStateException("You have already applied to this job");
        }
        SeekerProfile seekerProfile = user.getSeekerProfile();
        application.setAppliedAt(LocalDateTime.now());
        application.setCoverLetterUrl(applicationRequest.getCoverLetterUrl());
        application.setStatus(ApplicationStatus.APPLIED);
        application.setSeeker(seekerProfile);
        application.setJob(theJob);
        applicationRepo.save(application);

    }

    @Override
    public void updateApplication(Long applicationId, ApplicationRequest applicationRequest) {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;
        if (username == null) {
            throw new IllegalStateException("Not authenticated");
        }
        Application application = applicationRepo.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Application not found"));

        if (application.getSeeker() == null || application.getSeeker().getUser() == null ||
                !username.equals(application.getSeeker().getUser().getUsername())) {
            throw new org.springframework.security.access.AccessDeniedException("Forbidden");
        }

        application.setCoverLetterUrl(applicationRequest.getCoverLetterUrl());
        applicationRepo.save(application);
    }

    @Override
    public Page<Application> getApplicationsForEmployer(Long employerId, int page, int size) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;

        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (user.getEmployer() == null || !user.getEmployer().getId().equals(employerId)) {
            throw new AccessDeniedException("You can only view your own job applications");
        }
       
        Pageable pageable = Pageable.ofSize(size).withPage(page);   
        return applicationRepo.findByEmployerId(employerId, pageable);
    }

    @Override
    public Page<Application> getApplicationsForJob(Long jobId, int page, int size) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;

        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // Check if the user is the employer of this job
        if (user.getEmployer() == null) {
            throw new AccessDeniedException("Only employers can view job applications");
        }

        // Verify the job belongs to this employer
        Job job = jobRepo.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found"));
        
        if (!job.getEmployer().getId().equals(user.getEmployer().getId())) {
            throw new AccessDeniedException("You can only view applications for your own jobs");
        }

        Pageable pageable = Pageable.ofSize(size).withPage(page);
        return applicationRepo.findByJob_Id(jobId, pageable);
    }

    @Override
    public void updateApplicationStatus(Long applicationId, String status) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;

        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // Check if the user is an employer
        if (user.getEmployer() == null) {
            throw new AccessDeniedException("Only employers can update application status");
        }

        Application application = applicationRepo.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Application not found"));

        // Verify the application belongs to a job posted by this employer
        if (!application.getJob().getEmployer().getId().equals(user.getEmployer().getId())) {
            throw new AccessDeniedException("You can only update status for applications to your own jobs");
        }

        // Update the status
        try {
            ApplicationStatus newStatus = ApplicationStatus.valueOf(status);
            application.setStatus(newStatus);
            applicationRepo.save(application);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid status: " + status);
        }
    }

}
