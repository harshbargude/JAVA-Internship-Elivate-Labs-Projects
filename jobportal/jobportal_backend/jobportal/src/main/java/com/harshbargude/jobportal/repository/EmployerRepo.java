package com.harshbargude.jobportal.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.harshbargude.jobportal.entity.Application;
import com.harshbargude.jobportal.entity.Employer;

import java.util.Optional;

public interface EmployerRepo extends JpaRepository<Employer, Long> {
    Optional<Employer> findByEmployer_Username(String username);
}
