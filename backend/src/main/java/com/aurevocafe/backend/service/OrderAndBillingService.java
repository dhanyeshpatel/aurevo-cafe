package com.aurevocafe.backend.service;

import com.aurevocafe.backend.config.JwtAuthFilter.AuthenticatedUser;
import com.aurevocafe.backend.dto.ApiDtos.*;
import com.aurevocafe.backend.entity.*;
import com.aurevocafe.backend.repository.*;
import com.aurevocafe.backend.service.AuthService.GuestResolution;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class OrderAndBillingService {

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final CustomerRepository customerRepository;
    private final CafeSettingsRepository settingsRepository;
    private final InvoiceRepository invoiceRepository;
    private final SequenceRepository sequenceRepository;
    private final AuthService authService;
    private final NotificationService notificationService;

    public OrderAndBillingService(
        OrderRepository orderRepository,
        MenuItemRepository menuItemRepository,
        CustomerRepository customerRepository,
        CafeSettingsRepository settingsRepository,
        InvoiceRepository invoiceRepository,
        SequenceRepository sequenceRepository,
        AuthService authService,
        NotificationService notificationService
    ) {
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
        this.customerRepository = customerRepository;
        this.settingsRepository = settingsRepository;
        this.invoiceRepository = invoiceRepository;
        this.sequenceRepository = sequenceRepository;
        this.authService = authService;
        this.notificationService = notificationService;
    }

    @Transactional
    public OrderDto createOrder(CreateOrderRequest req, AuthenticatedUser currentUser) {
        GuestResolution resolved = resolveCustomerWithToken(req, currentUser);
        Customer customer = resolved.customer();
        CafeSettings settings = getSettings();

        if ("DINE_IN".equals(req.diningMode()) && (req.tableNumber() == null || req.tableNumber().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Table number is required for Dine-In orders");
        }
        if ("DELIVERY".equals(req.diningMode()) && (req.deliveryAddress() == null || req.deliveryAddress().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Delivery address is required for Delivery orders");
        }

        Order order = new Order();
        order.setOrderCode(sequenceRepository.nextOrderCode());
        order.setCustomer(customer);
        order.setDiningMode(req.diningMode());
        order.setTableNumber(req.tableNumber());
        order.setDeliveryAddress(req.deliveryAddress() != null ? req.deliveryAddress() : customer.getDefaultAddress());
        order.setNotes(req.notes());
        order.setOrderStatus("PENDING_PAYMENT");
        order.setPaymentStatus("UNPAID");

        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItemInput input : req.items()) {
            MenuItem menu = menuItemRepository.findById(input.menuItemId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found: " + input.menuItemId()));

            if (!"PUBLISHED".equals(menu.getCatalogStatus())
                || menu.getPriceInr() == null
                || !Boolean.TRUE.equals(menu.getIsAvailable())
                || menu.getStockQty() < input.quantity()) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    menu.getName() + " is not currently available for ordering"
                );
            }

            menu.setStockQty(menu.getStockQty() - input.quantity());
            if (menu.getStockQty() == 0) {
                menu.setIsAvailable(false);
            }
            menuItemRepository.save(menu);

            BigDecimal lineTotal = menu.getPriceInr()
                .multiply(BigDecimal.valueOf(input.quantity()))
                .setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setMenuItem(menu);
            oi.setItemName(menu.getName());
            oi.setUnitPriceInr(menu.getPriceInr());
            oi.setQuantity(input.quantity());
            oi.setCustomization(input.customization());
            oi.setLineTotalInr(lineTotal);
            order.getItems().add(oi);
        }

        BigDecimal gstRate = settings.getGstRatePercent()
            .divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
        BigDecimal totalGst = subtotal.multiply(gstRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal cgst = totalGst.divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
        BigDecimal sgst = totalGst.subtract(cgst);
        BigDecimal deliveryFee = "DELIVERY".equals(req.diningMode()) ? settings.getDeliveryFeeInr() : BigDecimal.ZERO;
        BigDecimal grandTotal = subtotal.add(cgst).add(sgst).add(deliveryFee).setScale(2, RoundingMode.HALF_UP);

        order.setSubtotalInr(subtotal);
        order.setCgstInr(cgst);
        order.setSgstInr(sgst);
        order.setDeliveryFeeInr(deliveryFee);
        order.setTotalInr(grandTotal);

        Order saved = orderRepository.save(order);
        return toOrderDto(saved, null, resolved.issuedToken());
    }

    @Transactional
    public Invoice markOrderPaidAndIssueInvoice(Order order, String paymentReference) {
        return invoiceRepository.findByOrderId(order.getId()).orElseGet(() -> {
            order.setPaymentStatus("PAID");
            if ("PENDING_PAYMENT".equals(order.getOrderStatus())) {
                order.setOrderStatus("CONFIRMED");
            }
            order.setUpdatedAt(OffsetDateTime.now());
            orderRepository.save(order);

            Customer customer = order.getCustomer();
            int earnedPoints = order.getTotalInr().divide(BigDecimal.valueOf(50), 0, RoundingMode.FLOOR).intValue();
            customer.setLoyaltyPoints(customer.getLoyaltyPoints() + Math.max(1, earnedPoints));
            customerRepository.save(customer);

            Invoice invoice = new Invoice();
            invoice.setInvoiceNumber(sequenceRepository.nextInvoiceNumber());
            invoice.setOrder(order);
            invoice.setCustomer(customer);
            invoice.setCustomerCode(customer.getCustomerCode());
            invoice.setCustomerName(customer.getFullName());
            invoice.setCustomerEmail(customer.getEmail());
            invoice.setCustomerMobile(customer.getMobile());
            invoice.setSubtotalInr(order.getSubtotalInr());
            invoice.setCgstInr(order.getCgstInr());
            invoice.setSgstInr(order.getSgstInr());
            invoice.setDeliveryFeeInr(order.getDeliveryFeeInr());
            invoice.setGrandTotalInr(order.getTotalInr());
            invoice.setPaymentReference(paymentReference);
            Invoice saved = invoiceRepository.save(invoice);

            notificationService.sendOrderPaidAndFeedbackGreeting(customer, order, saved);
            return saved;
        });
    }

    @Transactional(readOnly = true)
    public OrderDto getOrderByCode(String orderCode) {
        Order order = orderRepository.findByOrderCode(orderCode)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        String invNo = invoiceRepository.findByOrderId(order.getId()).map(Invoice::getInvoiceNumber).orElse(null);
        return toOrderDto(order, invNo);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getOrdersForCustomer(Long customerId) {
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream()
            .map(o -> toOrderDto(o, invoiceRepository.findByOrderId(o.getId()).map(Invoice::getInvoiceNumber).orElse(null)))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(o -> toOrderDto(o, invoiceRepository.findByOrderId(o.getId()).map(Invoice::getInvoiceNumber).orElse(null)))
            .toList();
    }

    @Transactional
    public OrderDto updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        order.setOrderStatus(status);
        order.setUpdatedAt(OffsetDateTime.now());
        Order saved = orderRepository.save(order);
        String invNo = invoiceRepository.findByOrderId(saved.getId()).map(Invoice::getInvoiceNumber).orElse(null);
        return toOrderDto(saved, invNo);
    }

    @Transactional(readOnly = true)
    public InvoiceDto getInvoiceByNumber(String invoiceNumber, AuthenticatedUser currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required to view invoice");
        }
        Invoice inv = invoiceRepository.findByInvoiceNumber(invoiceNumber)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invoice not found"));
        boolean isAdmin = "ADMIN".equals(currentUser.role());
        if (!isAdmin && !inv.getCustomer().getId().equals(currentUser.id())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to view this invoice");
        }
        return toInvoiceDto(inv);
    }

    @Transactional(readOnly = true)
    public InvoiceDto getInvoiceByNumberInternal(String invoiceNumber) {
        Invoice inv = invoiceRepository.findByInvoiceNumber(invoiceNumber)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invoice not found"));
        return toInvoiceDto(inv);
    }

    @Transactional(readOnly = true)
    public byte[] generateInvoicePdf(String invoiceNumber, AuthenticatedUser currentUser) {
        InvoiceDto dto = getInvoiceByNumber(invoiceNumber, currentUser);
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 36, 36, 40, 36);
            PdfWriter.getInstance(doc, baos);
            doc.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, new Color(36, 24, 17));
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 10, new Color(108, 91, 80));
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, new Color(30, 21, 16));
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 10, new Color(30, 21, 16));

            Paragraph header = new Paragraph(dto.cafeName(), titleFont);
            doc.add(header);
            doc.add(new Paragraph(dto.cafeAddress(), subFont));
            doc.add(new Paragraph("GSTIN: " + dto.gstin() + "  |  " + dto.cafePhone() + "  |  " + dto.cafeEmail(), subFont));
            doc.add(new Paragraph(" "));

            Paragraph invTitle = new Paragraph("OFFICIAL GST TAX INVOICE: " + dto.invoiceNumber(), FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13));
            doc.add(invTitle);
            doc.add(new Paragraph("Order Code: " + dto.orderCode() + "   |   Issued: "
                + dto.issuedAt().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy HH:mm")), bodyFont));
            doc.add(new Paragraph("Customer: " + dto.customerName() + " (" + dto.customerCode() + ")", bodyFont));
            doc.add(new Paragraph("Email: " + dto.customerEmail() + "   |   Mobile: " + dto.customerMobile(), bodyFont));
            doc.add(new Paragraph("Service Mode: " + dto.diningMode() + "   |   Payment Ref: " + dto.paymentReference(), bodyFont));
            doc.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(new float[]{1f, 4.5f, 1.2f, 1.8f, 2f});
            table.setWidthPercentage(100);
            String[] cols = {"#", "Item", "Qty", "Rate (INR)", "Total (INR)"};
            for (String col : cols) {
                PdfPCell cell = new PdfPCell(new Phrase(col, boldFont));
                cell.setBackgroundColor(new Color(242, 234, 220));
                cell.setPadding(6);
                table.addCell(cell);
            }

            int idx = 1;
            for (OrderItemDto item : dto.items()) {
                table.addCell(new PdfPCell(new Phrase(String.valueOf(idx++), bodyFont)));
                String label = item.itemName() + (item.customization() != null && !item.customization().isBlank()
                    ? " (" + item.customization() + ")" : "");
                table.addCell(new PdfPCell(new Phrase(label, bodyFont)));
                PdfPCell qtyCell = new PdfPCell(new Phrase(String.valueOf(item.quantity()), bodyFont));
                qtyCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(qtyCell);
                PdfPCell rateCell = new PdfPCell(new Phrase(item.unitPriceInr().toPlainString(), bodyFont));
                rateCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
                table.addCell(rateCell);
                PdfPCell totCell = new PdfPCell(new Phrase(item.lineTotalInr().toPlainString(), bodyFont));
                totCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
                table.addCell(totCell);
            }
            doc.add(table);
            doc.add(new Paragraph(" "));

            Paragraph totals = new Paragraph();
            totals.setAlignment(Element.ALIGN_RIGHT);
            totals.add(new Phrase("Subtotal: INR " + dto.subtotalInr().toPlainString() + "\n", bodyFont));
            totals.add(new Phrase("CGST (2.5%): INR " + dto.cgstInr().toPlainString() + "\n", bodyFont));
            totals.add(new Phrase("SGST (2.5%): INR " + dto.sgstInr().toPlainString() + "\n", bodyFont));
            if (dto.deliveryFeeInr().compareTo(BigDecimal.ZERO) > 0) {
                totals.add(new Phrase("Delivery Fee: INR " + dto.deliveryFeeInr().toPlainString() + "\n", bodyFont));
            }
            totals.add(new Phrase("GRAND TOTAL: INR " + dto.grandTotalInr().toPlainString() + "\n",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12)));
            doc.add(totals);

            doc.add(new Paragraph("\nThank you for brewing with AUREVO CAFE!", subFont));
            doc.close();
            return baos.toByteArray();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to generate invoice PDF", ex);
        }
    }

    private InvoiceDto toInvoiceDto(Invoice inv) {
        CafeSettings settings = getSettings();
        List<OrderItemDto> items = inv.getOrder().getItems().stream()
            .map(i -> new OrderItemDto(i.getId(), i.getMenuItem().getId(), i.getItemName(),
                i.getUnitPriceInr(), i.getQuantity(), i.getCustomization(), i.getLineTotalInr()))
            .toList();
        return new InvoiceDto(
            inv.getInvoiceNumber(),
            inv.getOrder().getOrderCode(),
            inv.getCustomerCode(),
            inv.getCustomerName(),
            inv.getCustomerEmail(),
            inv.getCustomerMobile(),
            inv.getOrder().getDiningMode(),
            settings.getCafeName(),
            settings.getGstin(),
            settings.getAddress(),
            settings.getPhone(),
            settings.getEmail(),
            inv.getSubtotalInr(),
            inv.getCgstInr(),
            inv.getSgstInr(),
            inv.getDeliveryFeeInr(),
            inv.getGrandTotalInr(),
            inv.getPaymentReference(),
            items,
            inv.getIssuedAt()
        );
    }

    public CafeSettings getSettings() {
        return settingsRepository.findById(1L)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Cafe settings not initialized"));
    }

    private GuestResolution resolveCustomerWithToken(CreateOrderRequest req, AuthenticatedUser currentUser) {
        if (currentUser != null) {
            return new GuestResolution(authService.getById(currentUser.id()), null);
        }
        if (req.customerCode() != null && !req.customerCode().isBlank()) {
            Customer c = customerRepository.findByCustomerCodeIgnoreCase(req.customerCode().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer ID not found: " + req.customerCode()));
            return new GuestResolution(c, null);
        }
        if (req.guestCustomer() != null) {
            return authService.resolveOrCreateGuestCustomerWithToken(req.guestCustomer());
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Login, Customer ID, or Guest customer details required");
    }

    private OrderDto toOrderDto(Order o, String invoiceNumber) {
        return toOrderDto(o, invoiceNumber, null);
    }

    private OrderDto toOrderDto(Order o, String invoiceNumber, String authToken) {
        List<OrderItemDto> itemDtos = o.getItems().stream()
            .map(i -> new OrderItemDto(
                i.getId(), i.getMenuItem().getId(), i.getItemName(),
                i.getUnitPriceInr(), i.getQuantity(), i.getCustomization(), i.getLineTotalInr()
            ))
            .toList();
        return new OrderDto(
            o.getId(),
            o.getOrderCode(),
            AuthService.toDto(o.getCustomer()),
            o.getDiningMode(),
            o.getTableNumber(),
            o.getDeliveryAddress(),
            o.getSubtotalInr(),
            o.getCgstInr(),
            o.getSgstInr(),
            o.getDeliveryFeeInr(),
            o.getTotalInr(),
            o.getOrderStatus(),
            o.getPaymentStatus(),
            o.getNotes(),
            invoiceNumber,
            authToken,
            itemDtos,
            o.getCreatedAt()
        );
    }
}
