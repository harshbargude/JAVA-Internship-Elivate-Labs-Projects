package com.harshbargude.jobportal.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.harshbargude.jobportal.entity.Job;
import com.harshbargude.jobportal.enums.JobType;

public interface JobRepo extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {
    Optional<Job> findByLocation (String location);
    Page<Job> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    Page<Job> findByJobType(JobType jobType, Pageable pageable);
    Page<Job> findByLocationContainingIgnoreCase(String location, Pageable pageable);
    Page<Job> findByActiveTrue(Pageable pageable);
    Page<Job> findByEmployerId(Long employerId, Pageable pageable);
    Page<Job> findBySalaryMinGreaterThanEqual(BigDecimal minSalary, Pageable pageable);
    Page<Job> findBySalaryMaxLessThanEqual(BigDecimal maxSalary, Pageable pageable);
    Page<Job> findByCreatedAtAfter(LocalDateTime dateTime, Pageable pageable);
    Page<Job> findByCreatedAtBefore(LocalDateTime dateTime, Pageable pageable);

    // Combining criteria
    Page<Job> findByLocationContainingIgnoreCaseAndJobType(String location, JobType jobType, Pageable pageable);
    Page<Job> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String title, String description, Pageable pageable);

    @EntityGraph(attributePaths = { "employer", "applications" })
    @Query("SELECT j FROM Job j WHERE j.employer.id = :employerId")
    Page<Job> findByEmployer_Id(@Param("employerId") Long employerId, Pageable pageable);

    // New method to count active jobs for a specific employer
    long countByEmployerIdAndActiveTrue(Long employerId);
    
    // New method to find all active jobs for an employer
    List<Job> findByEmployerIdAndActiveTrue(Long employerId);

}
