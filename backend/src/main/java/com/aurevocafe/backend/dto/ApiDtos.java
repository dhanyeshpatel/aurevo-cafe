package com.aurevocafe.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public final class ApiDtos {
    private ApiDtos() {}

    public record RegisterRequest(
        @NotBlank @Size(min = 2, max = 120) String fullName,
        @NotBlank @Email String email,
        @NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{8,20}$", message = "Enter a valid mobile number") String mobile,
        @NotBlank @Size(min = 6, max = 100) String password,
        String defaultAddress
    ) {}

    public record LoginRequest(
        @NotBlank String identifier,
        @NotBlank String password
    ) {}

    public record QuickCustomerRequest(
        @NotBlank @Size(min = 2, max = 120) String fullName,
        @NotBlank @Email String email,
        @NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{8,20}$", message = "Enter a valid mobile number") String mobile,
        String defaultAddress
    ) {}

    public record CustomerDto(
        Long id,
        String customerCode,
        String fullName,
        String email,
        String mobile,
        String role,
        String defaultAddress,
        Integer loyaltyPoints,
        OffsetDateTime createdAt
    ) {}

    public record AuthResponse(
        String token,
        CustomerDto customer
    ) {}

    public record MenuItemRequest(
        @NotBlank String slug,
        @NotBlank String name,
        String localName,
        String aliases,
        @NotBlank @Pattern(regexp = "GLOBAL_COFFEE|COFFEE_BEANS|FOOD_PAIRING") String category,
        @NotBlank String subcategory,
        String region,
        @NotBlank String originCountry,
        @NotBlank String roastLevel,
        String servingTemp,
        @NotBlank String tastingNotes,
        @NotBlank String shortDescription,
        String recipeDifference,
        @NotBlank String ingredients,
        @NotBlank String allergens,
        String brewingMethod,
        @NotBlank String servingSize,
        @DecimalMin("1.00") BigDecimal priceInr,
        @NotNull @Min(0) Integer caffeineMg,
        @NotNull Boolean isVeg,
        @NotNull Boolean isFeatured,
        @NotNull @Min(0) Integer stockQty,
        @NotNull Boolean isAvailable,
        String catalogStatus,
        String imageUrl,
        String imageAlt,
        String imageSource
    ) {}

    public record ApproveMenuItemRequest(
        @DecimalMin("1.00") BigDecimal priceInr,
        @Min(0) Integer stockQty,
        Boolean isAvailable,
        String catalogStatus
    ) {}

    public record OrderItemInput(
        @NotNull Long menuItemId,
        @NotNull @Min(1) @Max(50) Integer quantity,
        String customization
    ) {}

    public record CreateOrderRequest(
        String customerCode,
        @Valid QuickCustomerRequest guestCustomer,
        @NotBlank @Pattern(regexp = "DINE_IN|PICKUP|DELIVERY") String diningMode,
        String tableNumber,
        String deliveryAddress,
        String notes,
        @NotEmpty @Valid List<OrderItemInput> items
    ) {}

    public record OrderItemDto(
        Long id,
        Long menuItemId,
        String itemName,
        BigDecimal unitPriceInr,
        Integer quantity,
        String customization,
        BigDecimal lineTotalInr
    ) {}

    public record OrderDto(
        Long id,
        String orderCode,
        CustomerDto customer,
        String diningMode,
        String tableNumber,
        String deliveryAddress,
        BigDecimal subtotalInr,
        BigDecimal cgstInr,
        BigDecimal sgstInr,
        BigDecimal deliveryFeeInr,
        BigDecimal totalInr,
        String orderStatus,
        String paymentStatus,
        String notes,
        String invoiceNumber,
        String authToken,
        List<OrderItemDto> items,
        OffsetDateTime createdAt
    ) {}

    public record UpiInitResponse(
        Long paymentId,
        String orderCode,
        BigDecimal amountInr,
        String upiId,
        String merchantName,
        String upiUri,
        boolean upiConfigured
    ) {}

    public record UpiSubmitRequest(
        @NotBlank @Size(min = 6, max = 64) String utrReference
    ) {}

    public record RazorpayVerifyRequest(
        @NotBlank String razorpayOrderId,
        @NotBlank String razorpayPaymentId,
        @NotBlank String razorpaySignature
    ) {}

    public record InvoiceDto(
        String invoiceNumber,
        String orderCode,
        String customerCode,
        String customerName,
        String customerEmail,
        String customerMobile,
        String diningMode,
        String cafeName,
        String gstin,
        String cafeAddress,
        String cafePhone,
        String cafeEmail,
        BigDecimal subtotalInr,
        BigDecimal cgstInr,
        BigDecimal sgstInr,
        BigDecimal deliveryFeeInr,
        BigDecimal grandTotalInr,
        String paymentReference,
        List<OrderItemDto> items,
        OffsetDateTime issuedAt
    ) {}

    public record FeedbackRequest(
        String orderCode,
        @NotBlank String customerName,
        @Email String customerEmail,
        @NotNull @Min(1) @Max(5) Integer rating,
        @Min(1) @Max(5) Integer brewQualityRating,
        @Min(1) @Max(5) Integer serviceRating,
        @NotBlank @Size(min = 3, max = 1500) String comment
    ) {}

    public record ReservationRequest(
        @NotBlank String guestName,
        @NotBlank @Email String guestEmail,
        @NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{8,20}$") String guestMobile,
        @NotNull @Min(1) @Max(20) Integer partySize,
        @NotNull OffsetDateTime reservationDatetime,
        String occasion,
        String notes
    ) {}

    public record UpdateOrderStatusRequest(
        @NotBlank @Pattern(regexp = "PENDING_PAYMENT|CONFIRMED|BREWING|READY|COMPLETED|CANCELLED") String orderStatus
    ) {}

    public record CafeSettingsRequest(
        @NotBlank String cafeName,
        @NotBlank String tagline,
        @NotBlank String gstin,
        @NotBlank String address,
        @NotBlank String phone,
        @NotBlank @Email String email,
        String upiId,
        @NotBlank String upiMerchantName,
        @NotNull @DecimalMin("0.00") BigDecimal gstRatePercent,
        @NotNull @DecimalMin("0.00") BigDecimal deliveryFeeInr
    ) {}
}
