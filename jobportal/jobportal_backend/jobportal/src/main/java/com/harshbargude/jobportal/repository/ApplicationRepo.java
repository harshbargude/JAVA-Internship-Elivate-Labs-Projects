package com.harshbargude.jobportal.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.harshbargude.jobportal.entity.Application;

public interface ApplicationRepo extends JpaRepository<Application, Long> {

    @EntityGraph(attributePaths = { "job" })
    Page<Application> findBySeeker_User_Username(String username, Pageable pageable);

    boolean existsByJob_IdAndSeeker_User_Username(Long jobId, String username);

    @EntityGraph(attributePaths = { "job", "seeker" })
    @Query("SELECT a FROM Application a WHERE a.job.employer.id = :employerId")
    Page<Application> findByEmployerId(@Param("employerId") Long employerId, Pageable pageable);

    @EntityGraph(attributePaths = { "seeker" })
    Page<Application> findByJob_Id(Long jobId, Pageable pageable);

    // New method to count all applications for an employer (by joining through Job)
    long countByJob_Employer_Id(Long employerId);

    // New method to count applications received after a certain time for an employer
    long countByJob_Employer_IdAndAppliedAtAfter(Long employerId, LocalDateTime dateTime);

    // New method to get the top 5 most recent applications for an employer
    @EntityGraph(attributePaths = {"seeker", "job"})
    List<Application> findTop5ByJob_Employer_IdOrderByAppliedAtDesc(Long employerId);

}
