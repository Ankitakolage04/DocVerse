package com.doctorsearch.backend.controller;

import com.doctorsearch.backend.dto.AppointmentRequest;
import com.doctorsearch.backend.entity.Appointment;
import com.doctorsearch.backend.entity.Doctor;
import com.doctorsearch.backend.entity.User;
import com.doctorsearch.backend.repository.AppointmentRepository;
import com.doctorsearch.backend.repository.DoctorRepository;
import com.doctorsearch.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @PostMapping
    public ResponseEntity<?> bookAppointment(@RequestBody AppointmentRequest request) {
        if (request.getDoctor_id() == null || request.getDate() == null || request.getTime() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Missing appointment details."));
        }

        Long userId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findById(userId).orElse(null);
        Doctor doctor = doctorRepository.findById(request.getDoctor_id()).orElse(null);

        if (user == null || doctor == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid user or doctor."));
        }

        Appointment appointment = new Appointment();
        appointment.setUser(user);
        appointment.setDoctor(doctor);
        appointment.setDate(request.getDate());
        appointment.setTime(request.getTime());

        appointment = appointmentRepository.save(appointment);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Appointment booked successfully!",
                "appointment_id", appointment.getId()
        ));
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getMyAppointments() {
        Long userId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<Appointment> appointments = appointmentRepository.findByUserIdOrderByDateAscTimeAsc(userId);

        List<Map<String, Object>> response = appointments.stream().map(appt -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", appt.getId());
            map.put("date", appt.getDate());
            map.put("time", appt.getTime());
            map.put("doctor_name", appt.getDoctor().getName());
            map.put("specialty", appt.getDoctor().getSpecialty());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }
}
