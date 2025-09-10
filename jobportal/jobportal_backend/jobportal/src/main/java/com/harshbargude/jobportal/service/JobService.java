package com.harshbargude.jobportal.service;

import java.math.BigDecimal;
import java.util.Optional;

import org.springframework.data.domain.Page;

import com.harshbargude.jobportal.dto.Jobdtos.JobCreateRequest;
import com.harshbargude.jobportal.dto.Jobdtos.JobUpdateRequest;
import com.harshbargude.jobportal.entity.Job;
import com.harshbargude.jobportal.enums.JobType;

public interface JobService {
    public Page<Job> list(String query, String by, int page, int size);

    Page<Job> findFilteredJobs(String titleKeyword, String locationKeyword, JobType jobType,
                               BigDecimal minSalary, BigDecimal maxSalary, Long employerId,
                               Boolean activeStatus,
                               int page, int size, String sortBy, String sortDirection);

    public Optional<Job> getJobById(Long id);
    public Job createJob(JobCreateRequest request);
    public Job updateJob(JobUpdateRequest request);
    public void JobDelete(Long id);

    Page<Job> getJobsByEmployerId(Long employerId, int page, int size);
}
