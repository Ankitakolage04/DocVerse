package com.doctorsearch.backend.controller;

import com.doctorsearch.backend.entity.Doctor;
import com.doctorsearch.backend.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {

    @Autowired
    private DoctorRepository doctorRepository;

    @GetMapping
    public List<Doctor> getDoctors(@RequestParam(required = false, defaultValue = "") String search) {
        if (search != null && !search.trim().isEmpty()) {
            return doctorRepository.searchByNameOrSpecialty(search.trim());
        } else {
            return doctorRepository.findAll();
        }
    }
}
