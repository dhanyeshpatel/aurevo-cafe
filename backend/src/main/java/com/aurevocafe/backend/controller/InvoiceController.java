package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.config.JwtAuthFilter.AuthenticatedUser;
import com.aurevocafe.backend.dto.ApiDtos.InvoiceDto;
import com.aurevocafe.backend.service.OrderAndBillingService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final OrderAndBillingService orderService;

    public InvoiceController(OrderAndBillingService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/{invoiceNumber}")
    public InvoiceDto getInvoice(
        @PathVariable String invoiceNumber,
        @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return orderService.getInvoiceByNumber(invoiceNumber, currentUser);
    }

    @GetMapping(value = "/{invoiceNumber}/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> getInvoicePdf(
        @PathVariable String invoiceNumber,
        @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        byte[] pdfBytes = orderService.generateInvoicePdf(invoiceNumber, currentUser);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + invoiceNumber + ".pdf\"")
            .contentType(MediaType.APPLICATION_PDF)
            .body(pdfBytes);
    }
}
