package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.config.JwtAuthFilter.AuthenticatedUser;
import com.aurevocafe.backend.dto.ApiDtos.*;
import com.aurevocafe.backend.service.OrderAndBillingService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderAndBillingService orderService;

    public OrderController(OrderAndBillingService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public OrderDto createOrder(
        @Valid @RequestBody CreateOrderRequest req,
        @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return orderService.createOrder(req, currentUser);
    }

    @GetMapping("/code/{orderCode}")
    public OrderDto getByCode(@PathVariable String orderCode) {
        return orderService.getOrderByCode(orderCode);
    }

    @GetMapping("/my")
    public List<OrderDto> myOrders(@AuthenticationPrincipal AuthenticatedUser currentUser) {
        return orderService.getOrdersForCustomer(currentUser.id());
    }
}
