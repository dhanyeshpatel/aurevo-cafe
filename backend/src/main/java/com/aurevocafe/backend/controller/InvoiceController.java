package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.dto.ApiDtos.InvoiceDto;
import com.aurevocafe.backend.service.OrderAndBillingService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final OrderAndBillingService orderService;

    public InvoiceController(OrderAndBillingService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/{invoiceNumber}")
    public InvoiceDto getInvoice(@PathVariable String invoiceNumber) {
        return orderService.getInvoiceByNumber(invoiceNumber);
    }
}
