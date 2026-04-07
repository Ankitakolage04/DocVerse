package com.doctorsearch.backend.dto;

import lombok.Data;

@Data
public class AppointmentRequest {
    private Long doctor_id;
    private String date;
    private String time;
}
