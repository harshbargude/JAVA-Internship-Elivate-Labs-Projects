package com.harshbargude.jobportal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class SeekerDto {

    @Data
    public static class SeekerProfileResponse {
        private String email;
        private String username;
        private String fullName;
        private String headline;
        private String summary;
        private String resumeUrl;
    }

    @Data
    public static class UpdateSeekerProfileRequest {
        @NotBlank
        @Size(max = 255)
        private String fullName;

        @Size(max = 255)
        private String headline;

        private String summary;
    }
}