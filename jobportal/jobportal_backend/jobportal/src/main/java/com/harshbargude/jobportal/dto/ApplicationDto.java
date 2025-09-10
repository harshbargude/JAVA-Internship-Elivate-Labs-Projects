package com.harshbargude.jobportal.dto;

import lombok.Data;

public class ApplicationDto {

    @Data
    public static class ApplicationRequest{
        private String coverLetterUrl;
    }

}
