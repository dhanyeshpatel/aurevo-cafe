package com.aurevocafe.backend.service;

import com.aurevocafe.backend.config.JwtService;
import com.aurevocafe.backend.dto.ApiDtos.*;
import com.aurevocafe.backend.entity.Customer;
import com.aurevocafe.backend.repository.CustomerRepository;
import com.aurevocafe.backend.repository.SequenceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class AuthService {

    private final CustomerRepository customerRepository;
    private final SequenceRepository sequenceRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;

    public AuthService(
        CustomerRepository customerRepository,
        SequenceRepository sequenceRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        NotificationService notificationService
    ) {
        this.customerRepository = customerRepository;
        this.sequenceRepository = sequenceRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        String mobile = normalizeMobile(req.mobile());

        if (customerRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        if (customerRepository.findByMobile(mobile).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this mobile number already exists");
        }

        Customer customer = new Customer();
        customer.setCustomerCode(sequenceRepository.nextCustomerCode());
        customer.setFullName(req.fullName().trim());
        customer.setEmail(email);
        customer.setMobile(mobile);
        customer.setPasswordHash(passwordEncoder.encode(req.password()));
        customer.setRole("CUSTOMER");
        customer.setDefaultAddress(req.defaultAddress());
        Customer saved = customerRepository.save(customer);

        notificationService.sendWelcomeGreeting(saved);
        return new AuthResponse(jwtService.generateToken(saved), toDto(saved));
    }

    public AuthResponse login(LoginRequest req) {
        String id = req.identifier().trim();
        Customer customer = customerRepository.findByEmailIgnoreCase(id)
            .or(() -> customerRepository.findByMobile(normalizeMobile(id)))
            .or(() -> customerRepository.findByCustomerCodeIgnoreCase(id))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(req.password(), customer.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        return new AuthResponse(jwtService.generateToken(customer), toDto(customer));
    }

    public record GuestResolution(Customer customer, String issuedToken) {}

    @Transactional
    public Customer resolveOrCreateGuestCustomer(QuickCustomerRequest req) {
        return resolveOrCreateGuestCustomerWithToken(req).customer();
    }

    @Transactional
    public GuestResolution resolveOrCreateGuestCustomerWithToken(QuickCustomerRequest req) {
        String email = req.email().trim().toLowerCase();
        String mobile = normalizeMobile(req.mobile());

        var existingOpt = customerRepository.findByEmailIgnoreCase(email)
            .or(() -> customerRepository.findByMobile(mobile));
        if (existingOpt.isPresent()) {
            Customer existing = existingOpt.get();
            if (req.defaultAddress() != null && !req.defaultAddress().isBlank()) {
                existing.setDefaultAddress(req.defaultAddress().trim());
                existing = customerRepository.save(existing);
            }
            return new GuestResolution(existing, null);
        }

        Customer customer = new Customer();
        customer.setCustomerCode(sequenceRepository.nextCustomerCode());
        customer.setFullName(req.fullName().trim());
        customer.setEmail(email);
        customer.setMobile(mobile);
        customer.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
        customer.setRole("CUSTOMER");
        customer.setDefaultAddress(req.defaultAddress());
        Customer saved = customerRepository.save(customer);
        notificationService.sendWelcomeGreeting(saved);
        return new GuestResolution(saved, jwtService.generateToken(saved));
    }

    public Customer getById(Long id) {
        return customerRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
    }

    public static CustomerDto toDto(Customer c) {
        return new CustomerDto(
            c.getId(),
            c.getCustomerCode(),
            c.getFullName(),
            c.getEmail(),
            c.getMobile(),
            c.getRole(),
            c.getDefaultAddress(),
            c.getLoyaltyPoints(),
            c.getCreatedAt()
        );
    }

    private String normalizeMobile(String raw) {
        return raw.trim().replaceAll("\\s+", "");
    }
}
