package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.dto.ApiDtos.FeedbackRequest;
import com.aurevocafe.backend.service.FeedbackAndReservationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final FeedbackAndReservationService service;

    public FeedbackController(FeedbackAndReservationService service) {
        this.service = service;
    }

    @GetMapping
    public List<Map<String, Object>> list() {
        return service.listFeedback();
    }

    @PostMapping
    public Map<String, Object> submit(@Valid @RequestBody FeedbackRequest req) {
        return service.submitFeedback(req);
    }
}
