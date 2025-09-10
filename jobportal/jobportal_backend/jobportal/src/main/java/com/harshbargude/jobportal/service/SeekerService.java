package com.harshbargude.jobportal.service;

import com.harshbargude.jobportal.dto.SeekerDto.*;
import org.springframework.web.multipart.MultipartFile;

public interface SeekerService {
    SeekerProfileResponse getSeekerProfile(String username);
    SeekerProfileResponse updateSeekerProfile(String username, UpdateSeekerProfileRequest request);
}


