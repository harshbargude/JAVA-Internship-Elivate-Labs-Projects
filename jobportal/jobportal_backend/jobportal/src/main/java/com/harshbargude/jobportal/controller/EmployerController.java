package com.harshbargude.jobportal.controller;

import com.harshbargude.jobportal.entity.Application;
import com.harshbargude.jobportal.entity.Employer;
import com.harshbargude.jobportal.service.ApplicationService;
import com.harshbargude.jobportal.service.EmployerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/employers")
public class EmployerController {

    private final EmployerService employerService;
    private final ApplicationService applicationService;

    @Autowired
    public EmployerController(EmployerService employerService, ApplicationService applicationService) {
        this.employerService = employerService;
        this.applicationService = applicationService;
    }

    @GetMapping
    public List<Employer> getAllEmployers() {
        return employerService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Employer> getEmployerById(@PathVariable Long id) {
        Optional<Employer> employer = employerService.findById(id);
        return employer.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public Employer createEmployer(@RequestBody Employer employer) {
        return employerService.save(employer);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Employer> updateEmployer(@PathVariable Long id, @RequestBody Employer employerDetails) {
        Optional<Employer> updatedEmployer = employerService.update(id, employerDetails);
        return updatedEmployer.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEmployer(@PathVariable Long id) {
        boolean deleted = employerService.delete(id);
        if (deleted) {
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // get application for a specific employer
    @GetMapping("/{employerId}/applications")
    public ResponseEntity<Page<Application>> getApplicationsForEmployer(@PathVariable Long employerId,@RequestParam(defaultValue = "0") int page,@RequestParam(defaultValue = "10") int size) {
        Page<Application> applications =applicationService.getApplicationsForEmployer(employerId, page, size);
        return ResponseEntity.ok(applications);
    }

    // get current user's employer profile
    @GetMapping("/me")
    public ResponseEntity<Employer> getCurrentEmployer() {
        Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;
        
        if (username == null) {
            return ResponseEntity.status(401).build();
        }
        
        Optional<Employer> employer = employerService.findByUsername(username);
        return employer.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

}
