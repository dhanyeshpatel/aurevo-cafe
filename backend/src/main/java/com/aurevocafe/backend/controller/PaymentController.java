package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.dto.ApiDtos.*;
import com.aurevocafe.backend.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/upi/initiate/{orderCode}")
    public UpiInitResponse initiateUpi(@PathVariable String orderCode) {
        return paymentService.initiateUpiPayment(orderCode);
    }

    @PostMapping("/upi/submit-utr/{orderCode}")
    public Map<String, Object> submitUtr(
        @PathVariable String orderCode,
        @Valid @RequestBody UpiSubmitRequest req
    ) {
        return paymentService.submitUpiUtr(orderCode, req.utrReference());
    }

    @PostMapping("/razorpay/initiate/{orderCode}")
    public Map<String, Object> initiateRazorpay(@PathVariable String orderCode) {
        return paymentService.initiateRazorpayOrder(orderCode);
    }

    @PostMapping("/razorpay/verify")
    public InvoiceDto verifyRazorpay(@Valid @RequestBody RazorpayVerifyRequest req) {
        return paymentService.verifyRazorpayPayment(req);
    }
}
