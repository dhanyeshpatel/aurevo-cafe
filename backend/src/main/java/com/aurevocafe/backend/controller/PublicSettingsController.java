package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.config.AppProperties;
import com.aurevocafe.backend.entity.CafeSettings;
import com.aurevocafe.backend.service.OrderAndBillingService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicSettingsController {

    private final OrderAndBillingService orderService;
    private final AppProperties properties;

    public PublicSettingsController(OrderAndBillingService orderService, AppProperties properties) {
        this.orderService = orderService;
        this.properties = properties;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "service", "AUREVO CAFE API");
    }

    @GetMapping("/settings/public")
    public Map<String, Object> publicSettings() {
        CafeSettings s = orderService.getSettings();
        boolean upiReady = (s.getUpiId() != null && !s.getUpiId().isBlank())
            || (properties.getUpiId() != null && !properties.getUpiId().isBlank());
        boolean razorpayReady = properties.getRazorpayKeyId() != null && !properties.getRazorpayKeyId().isBlank();
        return Map.of(
            "cafeName", s.getCafeName(),
            "tagline", s.getTagline(),
            "gstin", s.getGstin(),
            "address", s.getAddress(),
            "phone", s.getPhone(),
            "email", s.getEmail(),
            "gstRatePercent", s.getGstRatePercent(),
            "deliveryFeeInr", s.getDeliveryFeeInr(),
            "upiConfigured", upiReady,
            "razorpayConfigured", razorpayReady
        );
    }
}
