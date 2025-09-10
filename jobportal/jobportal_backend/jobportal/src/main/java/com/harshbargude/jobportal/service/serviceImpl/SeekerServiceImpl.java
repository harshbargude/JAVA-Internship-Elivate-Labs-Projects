package com.harshbargude.jobportal.service.serviceImpl;




import com.harshbargude.jobportal.dto.SeekerDto.*;
import com.harshbargude.jobportal.entity.SeekerProfile;
import com.harshbargude.jobportal.entity.User;
import com.harshbargude.jobportal.repository.SeekerProfileRepo; // Assuming you create this repo
import com.harshbargude.jobportal.repository.UserRepo;
import com.harshbargude.jobportal.service.SeekerService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SeekerServiceImpl implements SeekerService {

    private final UserRepo userRepo;
    private final SeekerProfileRepo seekerProfileRepo; // Add this repository

    public SeekerServiceImpl(UserRepo userRepo, SeekerProfileRepo seekerProfileRepo) {
        this.userRepo = userRepo;
        this.seekerProfileRepo = seekerProfileRepo;
    }

    /**
     * Helper method to find a user or throw a standard exception.
     */
    private User findUserByUsername(String username) {
        return userRepo.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + username));
    }

    /**
     * Helper to get a SeekerProfile, creating one if it doesn't exist for the user.
     * This makes the system more robust for users who registered but haven't created a profile yet.
     */
    private SeekerProfile getOrCreateSeekerProfile(User user) {
        if (user.getSeekerProfile() == null) {
            SeekerProfile newProfile = new SeekerProfile();
            newProfile.setUser(user);
            newProfile.setFullName(user.getUsername()); // Default full name to username
            user.setSeekerProfile(newProfile);
            return seekerProfileRepo.save(newProfile);
        }
        return user.getSeekerProfile();
    }
    
    @Override
    @Transactional(readOnly = true)
    public SeekerProfileResponse getSeekerProfile(String username) {
        User user = findUserByUsername(username);
        SeekerProfile profile = getOrCreateSeekerProfile(user);

        // Map entity data to the response DTO
        SeekerProfileResponse response = new SeekerProfileResponse();
        response.setEmail(user.getEmail());
        response.setUsername(user.getUsername());
        response.setFullName(profile.getFullName());
        response.setHeadline(profile.getHeadline());
        response.setSummary(profile.getSummary());
        response.setResumeUrl(profile.getResumeUrl());

        return response;
    }

    @Override
    @Transactional
    public SeekerProfileResponse updateSeekerProfile(String username, UpdateSeekerProfileRequest request) {
        User user = findUserByUsername(username);
        SeekerProfile profile = getOrCreateSeekerProfile(user);

        // Update the profile with data from the request
        profile.setFullName(request.getFullName());
        profile.setHeadline(request.getHeadline());
        profile.setSummary(request.getSummary());

        seekerProfileRepo.save(profile);

        // Return the updated profile by calling the get method to ensure consistent data
        return getSeekerProfile(username);
    }

}
