package com.harshbargude.jobportal.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class UserDto {

    @Data
    public static class CreateUserRequest {
        private Long id;

        @NotBlank
        @Size(min = 3, max = 50)
        private String username;

        @NotBlank
        @Email
        private String email;

        // password only on create/update requests
        private String password;

        private boolean active = true;
    }

    @Data
    public static class UpdateUserRequestResponce {
        private Long id;

        @NotBlank
        @Size(min = 3, max = 50)
        private String username;

        @NotBlank
        @Email
        private String email;

        // password only on create/update requests
        private String password;

        private boolean active = true;
    }

    @Data
    public static class CreateUserResponce {
        private Long id;

        @NotBlank
        @Size(min = 3, max = 50)
        private String username;

        @NotBlank
        @Email
        private String email;

        private boolean active = true;
    }

}
