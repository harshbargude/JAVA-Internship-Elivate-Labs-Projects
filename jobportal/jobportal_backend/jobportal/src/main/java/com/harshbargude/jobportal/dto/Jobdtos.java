package com.harshbargude.jobportal.dto;

import java.math.BigDecimal;

import com.harshbargude.jobportal.enums.JobType;

import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Lob;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class Jobdtos {

    @Data
    public static class JobCreateRequest {

        @NotBlank
        @Size(min = 3, max = 255)
        private String title;

        @Lob
        @NotBlank
        private String description;

        @NotBlank
        @Size(min = 3, max = 255)
        private String location;

        private JobType job_type;

        private BigDecimal salary_min;

        private BigDecimal salary_max;

        @NotNull
        @Positive
        private Long employer_id;
    }

    @Data
    public static class JobUpdateRequest {

        @NotBlank
        @Size(min = 3, max = 255)
        private String title;

        @Lob
        @NotBlank
        private String discription;

        @NotBlank
        @Size(min = 3, max = 255)
        private String location;

        @Enumerated(EnumType.STRING)
        private JobType jobType;

        private BigDecimal salaryMin;

        private BigDecimal salaryMax;

        @NotNull
        @Positive
        private Long employerId;
    }
}
