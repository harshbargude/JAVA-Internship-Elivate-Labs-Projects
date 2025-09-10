package com.harshbargude.jobportal.controller;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.harshbargude.jobportal.dto.Jobdtos.JobCreateRequest;
import com.harshbargude.jobportal.dto.Jobdtos.JobUpdateRequest;
import com.harshbargude.jobportal.entity.Job;
import com.harshbargude.jobportal.service.JobService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService theJobService) {
        this.jobService = theJobService;
    }

    @GetMapping
    public Page<Job> listJobPage(
            @RequestParam(value = "q", required = false) String query,
            @RequestParam(value = "by", required = false, defaultValue = "title") String by,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size) {
        return jobService.list(query, by, page, size);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Job> getDetailOfJobById(@PathVariable Long id) {
        return jobService.getJobById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());

    }

    @PostMapping
    public ResponseEntity<Job> creatJob(@Valid @RequestBody JobCreateRequest request) {
        return ResponseEntity.ok(
                jobService.createJob(request));
    }

    @PutMapping("{id}")
    public ResponseEntity<Job> updateJob(@PathVariable Long id, @Valid @RequestBody JobUpdateRequest request) {
        return ResponseEntity.ok(jobService.updateJob(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        jobService.JobDelete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/employer/{employerId}")
    public Page<Job> getJobsByEmployerId(
            @PathVariable Long employerId,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size) {
        return jobService.getJobsByEmployerId(employerId, page, size);
    }

}
