package com.harshbargude.jobportal.service;

import org.springframework.data.domain.Page;

import com.harshbargude.jobportal.dto.ApplicationDto.ApplicationRequest;
import com.harshbargude.jobportal.entity.Application;

public interface ApplicationService {
    public Page<Application> listApplications(String query, String by, int page, int size);
    public void applyForJob(Long job_id, ApplicationRequest applicationRequest);
    // public void updateApplication(Long applicationId, ApplicationDto applicationDto);
    public void updateApplication(Long applicationId, ApplicationRequest applicationDto);
    Page<Application> getApplicationsForEmployer(Long employerId, int page, int size);
    Page<Application> getApplicationsForJob(Long jobId, int page, int size);
    void updateApplicationStatus(Long applicationId, String status);

}
