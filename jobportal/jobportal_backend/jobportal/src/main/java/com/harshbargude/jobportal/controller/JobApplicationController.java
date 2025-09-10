package com.harshbargude.jobportal.controller;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.harshbargude.jobportal.dto.ApplicationDto.ApplicationRequest;
import com.harshbargude.jobportal.entity.Application;
import com.harshbargude.jobportal.service.ApplicationService;

@RestController
@RequestMapping("/api/v1/applications")
public class JobApplicationController {

    private final ApplicationService applicationService;

    public JobApplicationController(ApplicationService theApplicationService){
        this.applicationService = theApplicationService;
    }

    @GetMapping
    public  Page<Application> listApplications(
            @RequestParam(value = "q", required = false) String query,
            @RequestParam(value = "by", required = false, defaultValue = "title") String by,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size) {

        return applicationService.listApplications(query, by, page, size);
    }


    @PostMapping("/{job_id}")
    public void ApplyForJob(@PathVariable Long job_id, @RequestBody ApplicationRequest applicationRequest){
        applicationService.applyForJob(job_id, applicationRequest);
    }

    @GetMapping("/status/{job_id}")
    public java.util.Map<String, Object> hasApplied(@PathVariable Long job_id) {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;
        boolean applied = false;
        if (username != null) {
            applied = applicationService
                .listApplications(null, null, 0, 1)
                .getContent().stream().anyMatch(a -> a.getJob() != null && a.getJob().getId().equals(job_id));
        }
        return java.util.Map.of("applied", applied);
    }

    @PutMapping("/{application_id}")
    public void updateApplication(@PathVariable Long application_id, @RequestBody ApplicationRequest applicationRequest){
        applicationService.updateApplication(application_id, applicationRequest);
    }

    // Get applications for a specific job (for employers)
    @GetMapping("/job/{jobId}")
    public ResponseEntity<Page<Application>> getApplicationsForJob(@PathVariable Long jobId, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        Page<Application> applications = applicationService.getApplicationsForJob(jobId, page, size);
        return ResponseEntity.ok(applications);
    }

    // Update application status (for employers)
    @PutMapping("/{applicationId}/status")
    public ResponseEntity<Void> updateApplicationStatus(@PathVariable Long applicationId, @RequestBody java.util.Map<String, String> request) {
        String status = request.get("status");
        applicationService.updateApplicationStatus(applicationId, status);
        return ResponseEntity.ok().build();
    }

}
