package com.harshbargude.jobportal.service;

import com.harshbargude.jobportal.entity.Application;
import com.harshbargude.jobportal.entity.Employer;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;

public interface EmployerService {
    List<Employer> findAll();
    Optional<Employer> findById(Long id);
    Employer save(Employer employer);
    Optional<Employer> update(Long id, Employer employerDetails);
    boolean delete(Long id);
    Optional<Employer> findByUsername(String username);
}
