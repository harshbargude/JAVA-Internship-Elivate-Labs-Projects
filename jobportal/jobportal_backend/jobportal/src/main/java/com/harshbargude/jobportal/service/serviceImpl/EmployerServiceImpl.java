package com.harshbargude.jobportal.service.serviceImpl;

import com.harshbargude.jobportal.entity.Application;
import com.harshbargude.jobportal.entity.Employer;
import com.harshbargude.jobportal.entity.User;
import com.harshbargude.jobportal.repository.ApplicationRepo;
import com.harshbargude.jobportal.repository.EmployerRepo;
import com.harshbargude.jobportal.repository.UserRepo;
import com.harshbargude.jobportal.service.EmployerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EmployerServiceImpl implements EmployerService {

    private final EmployerRepo employerRepo;
    private final UserRepo userRepo;
    private final ApplicationRepo applicationRepo;


    @Autowired
    public EmployerServiceImpl(EmployerRepo employerRepo, UserRepo userRepo, ApplicationRepo applicationRepo) {
        this.employerRepo = employerRepo;
        this.userRepo = userRepo;
        this.applicationRepo = applicationRepo;
    }

    @Override
    public List<Employer> findAll() {
        return employerRepo.findAll();
    }

    @Override
    public Optional<Employer> findById(Long id) {
        return employerRepo.findById(id);
    }

    @Override
    public Employer save(Employer employer) {
        return employerRepo.save(employer);
    }

    @Override
    public Optional<Employer> update(Long id, Employer employerDetails) {
        return employerRepo.findById(id)
                .map(existingEmployer -> {
                    existingEmployer.setName(employerDetails.getName());
                    existingEmployer.setDescription(employerDetails.getDescription());
                    existingEmployer.setWebsite(employerDetails.getWebsite());
                    existingEmployer.setLogo_url(employerDetails.getLogo_url());
                    return employerRepo.save(existingEmployer);
                });
    }

    @Override
    public boolean delete(Long id) {
        if (employerRepo.existsById(id)) {
            employerRepo.deleteById(id);
            return true;
        }
        return false;
    }

    @Override
    public Optional<Employer> findByUsername(String username) {
        return employerRepo.findByEmployer_Username(username);
    }
}
