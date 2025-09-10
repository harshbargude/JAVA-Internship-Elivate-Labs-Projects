package com.harshbargude.jobportal.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import com.harshbargude.jobportal.entity.Role;
import com.harshbargude.jobportal.repository.RoleRepo;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final RoleRepo roleRepository;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        ensureRoleExist("ROLE_SEEKER");
        ensureRoleExist("ROLE_EMPLOYER");
        ensureRoleExist("ROLE_ADMIN");
        // job seakerr
    }

    private void ensureRoleExist(String name) {
        if(!roleRepository.existsByRoleName(name)){
            Role role = new Role();
            role.setRoleName(name); 
            roleRepository.save(role);
        }
    }

}
