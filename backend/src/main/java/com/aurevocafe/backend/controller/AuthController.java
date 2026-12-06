package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.config.JwtAuthFilter.AuthenticatedUser;
import com.aurevocafe.backend.dto.ApiDtos.*;
import com.aurevocafe.backend.entity.Customer;
import com.aurevocafe.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @PostMapping("/quick-customer")
    public CustomerDto quickCustomer(@Valid @RequestBody QuickCustomerRequest req) {
        Customer c = authService.resolveOrCreateGuestCustomer(req);
        return AuthService.toDto(c);
    }

    @GetMapping("/me")
    public CustomerDto me(@AuthenticationPrincipal AuthenticatedUser user) {
        return AuthService.toDto(authService.getById(user.id()));
    }
}
