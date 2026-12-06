package com.aurevocafe.backend.service;

import com.aurevocafe.backend.config.AppProperties;
import com.aurevocafe.backend.dto.ApiDtos.*;
import com.aurevocafe.backend.entity.CafeSettings;
import com.aurevocafe.backend.entity.Invoice;
import com.aurevocafe.backend.entity.Order;
import com.aurevocafe.backend.entity.Payment;
import com.aurevocafe.backend.repository.OrderRepository;
import com.aurevocafe.backend.repository.PaymentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;

@Service
public class PaymentService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final OrderAndBillingService orderAndBillingService;
    private final AppProperties properties;
    private final RestClient restClient;

    public PaymentService(
        OrderRepository orderRepository,
        PaymentRepository paymentRepository,
        OrderAndBillingService orderAndBillingService,
        AppProperties properties
    ) {
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.orderAndBillingService = orderAndBillingService;
        this.properties = properties;
        this.restClient = RestClient.create();
    }

    @Transactional
    public UpiInitResponse initiateUpiPayment(String orderCode) {
        Order order = getOrder(orderCode);
        if ("PAID".equals(order.getPaymentStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Order is already paid");
        }
        CafeSettings settings = orderAndBillingService.getSettings();
        String upiId = (settings.getUpiId() != null && !settings.getUpiId().isBlank())
            ? settings.getUpiId().trim()
            : properties.getUpiId().trim();

        boolean configured = !upiId.isBlank();
        String merchantName = settings.getUpiMerchantName();
        String upiUri = configured ? buildUpiUri(upiId, merchantName, order.getTotalInr(), order.getOrderCode()) : "";

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod("UPI_QR");
        payment.setUpiIdUsed(upiId);
        payment.setAmountInr(order.getTotalInr());
        payment.setStatus("INITIATED");
        Payment saved = paymentRepository.save(payment);

        return new UpiInitResponse(
            saved.getId(),
            order.getOrderCode(),
            order.getTotalInr(),
            upiId,
            merchantName,
            upiUri,
            configured
        );
    }

    @Transactional
    public Map<String, Object> submitUpiUtr(String orderCode, String utrReference) {
        Order order = getOrder(orderCode);
        if ("PAID".equals(order.getPaymentStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Order is already paid");
        }
        Payment payment = paymentRepository.findFirstByOrderIdOrderByCreatedAtDesc(order.getId())
            .orElseGet(() -> {
                Payment p = new Payment();
                p.setOrder(order);
                p.setPaymentMethod("UPI_QR");
                p.setAmountInr(order.getTotalInr());
                return p;
            });

        payment.setUpiUtrReference(utrReference.trim());
        payment.setStatus("SUBMITTED_FOR_VERIFICATION");
        paymentRepository.save(payment);

        order.setPaymentStatus("UPI_SUBMITTED");
        order.setUpdatedAt(OffsetDateTime.now());
        orderRepository.save(order);

        return Map.of(
            "orderCode", order.getOrderCode(),
            "paymentStatus", order.getPaymentStatus(),
            "utrReference", payment.getUpiUtrReference(),
            "message", "UPI UTR submitted. Barista/Owner verification will issue your official tax invoice."
        );
    }

    @Transactional
    public InvoiceDto adminVerifyUpiPayment(Long orderId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        Payment payment = paymentRepository.findFirstByOrderIdOrderByCreatedAtDesc(order.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No UPI payment record found"));

        if (payment.getUpiUtrReference() == null || payment.getUpiUtrReference().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Customer has not submitted a UTR reference yet");
        }

        payment.setStatus("VERIFIED");
        payment.setVerifiedAt(OffsetDateTime.now());
        paymentRepository.save(payment);

        Invoice invoice = orderAndBillingService.markOrderPaidAndIssueInvoice(
            order,
            "UPI-UTR-" + payment.getUpiUtrReference()
        );
        return orderAndBillingService.getInvoiceByNumberInternal(invoice.getInvoiceNumber());
    }

    @Transactional
    @SuppressWarnings("unchecked")
    public Map<String, Object> initiateRazorpayOrder(String orderCode) {
        if (properties.getRazorpayKeyId().isBlank() || properties.getRazorpayKeySecret().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Razorpay keys are not configured yet. Use UPI QR or add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env."
            );
        }
        Order order = getOrder(orderCode);
        long amountPaise = order.getTotalInr().multiply(BigDecimal.valueOf(100)).longValueExact();
        String basicAuth = Base64.getEncoder().encodeToString(
            (properties.getRazorpayKeyId() + ":" + properties.getRazorpayKeySecret()).getBytes(StandardCharsets.UTF_8)
        );

        Map<String, Object> rzOrder = restClient.post()
            .uri("https://api.razorpay.com/v1/orders")
            .header("Authorization", "Basic " + basicAuth)
            .contentType(MediaType.APPLICATION_JSON)
            .body(Map.of(
                "amount", amountPaise,
                "currency", "INR",
                "receipt", order.getOrderCode()
            ))
            .retrieve()
            .body(Map.class);

        String rzOrderId = String.valueOf(rzOrder.get("id"));
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod("RAZORPAY");
        payment.setGatewayOrderId(rzOrderId);
        payment.setAmountInr(order.getTotalInr());
        payment.setStatus("INITIATED");
        paymentRepository.save(payment);

        return Map.of(
            "keyId", properties.getRazorpayKeyId(),
            "razorpayOrderId", rzOrderId,
            "amountPaise", amountPaise,
            "currency", "INR",
            "orderCode", order.getOrderCode()
        );
    }

    @Transactional
    public InvoiceDto verifyRazorpayPayment(RazorpayVerifyRequest req) {
        if (properties.getRazorpayKeySecret().isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Razorpay secret not configured");
        }
        String payload = req.razorpayOrderId() + "|" + req.razorpayPaymentId();
        String expectedSig = hmacSha256Hex(payload, properties.getRazorpayKeySecret());
        if (!expectedSig.equalsIgnoreCase(req.razorpaySignature())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid Razorpay payment signature");
        }

        Payment payment = paymentRepository.findByGatewayOrderId(req.razorpayOrderId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Gateway order not found"));

        payment.setGatewayPaymentId(req.razorpayPaymentId());
        payment.setGatewaySignature(req.razorpaySignature());
        payment.setStatus("VERIFIED");
        payment.setVerifiedAt(OffsetDateTime.now());
        paymentRepository.save(payment);

        Invoice invoice = orderAndBillingService.markOrderPaidAndIssueInvoice(
            payment.getOrder(),
            "RZP-" + req.razorpayPaymentId()
        );
        return orderAndBillingService.getInvoiceByNumberInternal(invoice.getInvoiceNumber());
    }

    private Order getOrder(String orderCode) {
        return orderRepository.findByOrderCode(orderCode)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found: " + orderCode));
    }

    private String buildUpiUri(String upiId, String merchantName, BigDecimal amount, String orderCode) {
        return "upi://pay?pa=" + encode(upiId)
            + "&pn=" + encode(merchantName)
            + "&tr=" + encode(orderCode)
            + "&tn=" + encode("AUREVO CAFE Order " + orderCode)
            + "&am=" + amount.toPlainString()
            + "&cu=INR";
    }

    private String encode(String val) {
        return URLEncoder.encode(val, StandardCharsets.UTF_8).replace("+", "%20");
    }

    private String hmacSha256Hex(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("HMAC calculation failed", ex);
        }
    }
}
