package com.harshbargude.jobportal.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.harshbargude.jobportal.entity.SeekerProfile;

public interface SeekerProfileRepo extends JpaRepository<SeekerProfile, Long>{
    
}
