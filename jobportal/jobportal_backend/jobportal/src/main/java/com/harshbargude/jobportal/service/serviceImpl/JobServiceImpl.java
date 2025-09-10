package com.harshbargude.jobportal.service.serviceImpl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.harshbargude.jobportal.dto.Jobdtos.JobCreateRequest;
import com.harshbargude.jobportal.dto.Jobdtos.JobUpdateRequest;
import com.harshbargude.jobportal.entity.Employer;
import com.harshbargude.jobportal.entity.Job;
import com.harshbargude.jobportal.entity.User;
import com.harshbargude.jobportal.enums.JobType;
import com.harshbargude.jobportal.repository.EmployerRepo;
import com.harshbargude.jobportal.repository.JobRepo;
import com.harshbargude.jobportal.repository.UserRepo;
import com.harshbargude.jobportal.service.JobService;
import com.harshbargude.jobportal.service.specifications.JobSpecification;

@Service
public class JobServiceImpl implements JobService {

    private final JobRepo jobRepo;
    private final EmployerRepo employerRepo;
    private final UserRepo userRepo;

    public JobServiceImpl(JobRepo thejJobRepo, EmployerRepo employerRepo, UserRepo userRepo) {
        this.jobRepo = thejJobRepo;
        this.employerRepo = employerRepo;
        this.userRepo = userRepo;
    }

    @Override
    public Page<Job> list(String query, String by, int pageNumber, int pageSize) {
        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        if (query == null || query.isBlank()) {
            return jobRepo.findAll(pageable);
        }

        Specification<Job> spec = JobSpecification.hasKeyword(query);
        return jobRepo.findAll(spec, pageable);
    }

    @Override
    public Optional<Job> getJobById(Long id) {
        return jobRepo.findById(id);
    }

    @Override
    public Job createJob(JobCreateRequest request) {
        Employer emp = employerRepo.findById(request.getEmployer_id())
                .orElseThrow(() -> new IllegalArgumentException("Invalid employer ID"));
        Job job = new Job();
        job.setTitle(request.getTitle());
        // ensure createdAt is always set (DB column is NOT NULL)
        LocalDateTime timenow = LocalDateTime.now();
        job.setCreatedAt(timenow);
        job.setDescription(request.getDescription());
        job.setLocation(request.getLocation());
        job.setJobType(request.getJob_type());
        job.setSalaryMin(request.getSalary_min());
        job.setSalaryMax(request.getSalary_max());
        job.setActive(true); // default to active when created
        job.setEmployer(emp);
        // final safety: if createdAt somehow null, set it again
        if (job.getCreatedAt() == null) {
            job.setCreatedAt(LocalDateTime.now());
        }

        try {
            return jobRepo.save(job);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to save job: " + ex.getMessage(), ex);
        }
    }

    @Override
    public Job updateJob(JobUpdateRequest request) {
        return null;
    }

    @Override
    public void JobDelete(Long id) {
    }

    @Override
    public Page<Job> findFilteredJobs(String titleKeyword, String locationKeyword, JobType jobType,
            BigDecimal minSalary, BigDecimal maxSalary, Long employerId, Boolean activeStatus, int page, int size,
            String sortBy, String sortDirection) {

        Sort.Direction dir = sortDirection.equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(dir, sortBy));

        // Build the specification dynamically
        Specification<Job> spec = JobSpecification.searchJobs(
                titleKeyword, // Use titleKeyword as the general search 'query' here
                jobType,
                locationKeyword, // Use locationKeyword as the specific 'location' filter
                minSalary,
                maxSalary,
                employerId,
                activeStatus);
        return jobRepo.findAll(spec, pageable);
    }

    @Override
    public Page<Job> getJobsByEmployerId(Long employerId, int page, int size) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth != null ? auth.getName() : null;

        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (user.getEmployer() == null || !user.getEmployer().getId().equals(employerId)) {
            throw new AccessDeniedException("You can only view your own job applications");
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return jobRepo.findByEmployer_Id(employerId, pageable);
    }

}
