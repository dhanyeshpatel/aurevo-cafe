package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.dto.ApiDtos.ReservationRequest;
import com.aurevocafe.backend.entity.TableReservation;
import com.aurevocafe.backend.service.FeedbackAndReservationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final FeedbackAndReservationService service;

    public ReservationController(FeedbackAndReservationService service) {
        this.service = service;
    }

    @PostMapping
    public TableReservation create(@Valid @RequestBody ReservationRequest req) {
        return service.createReservation(req);
    }
}
