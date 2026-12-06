package com.aurevocafe.backend.controller;

import com.aurevocafe.backend.dto.ApiDtos.*;
import com.aurevocafe.backend.entity.CafeSettings;
import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.entity.NotificationLog;
import com.aurevocafe.backend.entity.TableReservation;
import com.aurevocafe.backend.repository.*;
import com.aurevocafe.backend.service.AuthService;
import com.aurevocafe.backend.service.CoffeeOriginCatalogImporter;
import com.aurevocafe.backend.service.GlobalCoffeeCatalogImporter;
import com.aurevocafe.backend.service.MenuService;
import com.aurevocafe.backend.service.OrderAndBillingService;
import com.aurevocafe.backend.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final OrderAndBillingService orderService;
    private final PaymentService paymentService;
    private final MenuService menuService;
    private final GlobalCoffeeCatalogImporter catalogImporter;
    private final CoffeeOriginCatalogImporter originCatalogImporter;
    private final CustomerRepository customerRepository;
    private final MenuItemRepository menuItemRepository;
    private final OrderRepository orderRepository;
    private final InvoiceRepository invoiceRepository;
    private final NotificationLogRepository notificationLogRepository;
    private final TableReservationRepository reservationRepository;
    private final CafeSettingsRepository settingsRepository;

    public AdminController(
        OrderAndBillingService orderService,
        PaymentService paymentService,
        MenuService menuService,
        GlobalCoffeeCatalogImporter catalogImporter,
        CoffeeOriginCatalogImporter originCatalogImporter,
        CustomerRepository customerRepository,
        MenuItemRepository menuItemRepository,
        OrderRepository orderRepository,
        InvoiceRepository invoiceRepository,
        NotificationLogRepository notificationLogRepository,
        TableReservationRepository reservationRepository,
        CafeSettingsRepository settingsRepository
    ) {
        this.orderService = orderService;
        this.paymentService = paymentService;
        this.menuService = menuService;
        this.catalogImporter = catalogImporter;
        this.originCatalogImporter = originCatalogImporter;
        this.customerRepository = customerRepository;
        this.menuItemRepository = menuItemRepository;
        this.orderRepository = orderRepository;
        this.invoiceRepository = invoiceRepository;
        this.notificationLogRepository = notificationLogRepository;
        this.reservationRepository = reservationRepository;
        this.settingsRepository = settingsRepository;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        List<OrderDto> orders = orderService.getAllOrders();
        BigDecimal paidRevenue = orders.stream()
            .filter(o -> "PAID".equals(o.paymentStatus()))
            .map(OrderDto::totalInr)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingVerification = orders.stream()
            .filter(o -> "UPI_SUBMITTED".equals(o.paymentStatus()))
            .count();

        long lowStockCount = menuItemRepository.findAll().stream()
            .filter(m -> m.getStockQty() <= 10)
            .count();

        return Map.of(
            "totalCustomers", customerRepository.count(),
            "totalOrders", orders.size(),
            "totalInvoices", invoiceRepository.count(),
            "paidRevenueInr", paidRevenue,
            "pendingUpiVerifications", pendingVerification,
            "lowStockItems", lowStockCount,
            "menuItemCount", menuItemRepository.count()
        );
    }

    @GetMapping("/orders")
    public List<OrderDto> allOrders() {
        return orderService.getAllOrders();
    }

    @PatchMapping("/orders/{orderId}/status")
    public OrderDto updateOrderStatus(
        @PathVariable Long orderId,
        @Valid @RequestBody UpdateOrderStatusRequest req
    ) {
        return orderService.updateOrderStatus(orderId, req.orderStatus());
    }

    @PostMapping("/orders/{orderId}/verify-upi")
    public InvoiceDto verifyUpiPayment(@PathVariable Long orderId) {
        return paymentService.adminVerifyUpiPayment(orderId);
    }

    @GetMapping("/customers")
    public List<CustomerDto> customers() {
        return customerRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(AuthService::toDto)
            .toList();
    }

    @GetMapping("/menu")
    public List<MenuItem> adminMenu() {
        return menuService.listAllForAdmin();
    }

    @PostMapping("/menu/import-catalog")
    public GlobalCoffeeCatalogImporter.ImportSummary importCatalog() {
        return catalogImporter.importCatalog();
    }

    @PostMapping("/origins/import")
    public CoffeeOriginCatalogImporter.OriginImportSummary importOrigins() {
        return originCatalogImporter.importOriginsAndVarieties();
    }

    @PatchMapping("/menu/{id}/approve")
    public MenuItem approveMenuItem(@PathVariable Long id, @Valid @RequestBody ApproveMenuItemRequest req) {
        return menuService.approvePricingAndStock(id, req.priceInr(), req.stockQty(), req.isAvailable(), req.catalogStatus());
    }

    @PostMapping("/menu")
    public MenuItem createMenu(@Valid @RequestBody MenuItemRequest req) {
        return menuService.create(req);
    }

    @PutMapping("/menu/{id}")
    public MenuItem updateMenu(@PathVariable Long id, @Valid @RequestBody MenuItemRequest req) {
        return menuService.update(id, req);
    }

    @DeleteMapping("/menu/{id}")
    public Map<String, String> deleteMenu(@PathVariable Long id) {
        menuService.delete(id);
        return Map.of("deleted", "true");
    }

    @GetMapping("/notifications")
    public List<Map<String, Object>> notifications() {
        return notificationLogRepository.findTop100ByOrderByCreatedAtDesc().stream()
            .map(this::toNotifMap)
            .toList();
    }

    @GetMapping("/reservations")
    public List<TableReservation> reservations() {
        return reservationRepository.findAllByOrderByReservationDatetimeDesc();
    }

    @GetMapping("/settings")
    public CafeSettings getSettings() {
        return orderService.getSettings();
    }

    @PutMapping("/settings")
    public CafeSettings updateSettings(@Valid @RequestBody CafeSettingsRequest req) {
        CafeSettings s = orderService.getSettings();
        s.setCafeName(req.cafeName().trim());
        s.setTagline(req.tagline().trim());
        s.setGstin(req.gstin().trim());
        s.setAddress(req.address().trim());
        s.setPhone(req.phone().trim());
        s.setEmail(req.email().trim());
        s.setUpiId(req.upiId() != null ? req.upiId().trim() : "");
        s.setUpiMerchantName(req.upiMerchantName().trim());
        s.setGstRatePercent(req.gstRatePercent());
        s.setDeliveryFeeInr(req.deliveryFeeInr());
        s.setUpdatedAt(OffsetDateTime.now());
        return settingsRepository.save(s);
    }

    private Map<String, Object> toNotifMap(NotificationLog n) {
        return Map.of(
            "id", n.getId(),
            "channel", n.getChannel(),
            "recipient", n.getRecipient(),
            "subject", n.getSubject() != null ? n.getSubject() : "",
            "messageBody", n.getMessageBody() != null ? n.getMessageBody() : "",
            "deliveryStatus", n.getDeliveryStatus(),
            "providerResponse", n.getProviderResponse() != null ? n.getProviderResponse() : "",
            "createdAt", n.getCreatedAt().toString()
        );
    }
}
