package com.aurevocafe.backend;

import com.aurevocafe.backend.config.JwtAuthFilter.AuthenticatedUser;
import com.aurevocafe.backend.dto.ApiDtos.*;
import com.aurevocafe.backend.entity.CafeSettings;
import com.aurevocafe.backend.entity.MenuItem;
import com.aurevocafe.backend.repository.CafeSettingsRepository;
import com.aurevocafe.backend.repository.MenuItemRepository;
import com.aurevocafe.backend.repository.NotificationLogRepository;
import com.aurevocafe.backend.service.AuthService;
import com.aurevocafe.backend.service.CoffeeOriginCatalogImporter;
import com.aurevocafe.backend.service.FeedbackAndReservationService;
import com.aurevocafe.backend.service.GlobalCoffeeCatalogImporter;
import com.aurevocafe.backend.service.MenuService;
import com.aurevocafe.backend.service.OrderAndBillingService;
import com.aurevocafe.backend.service.PaymentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional
class AurevoBackendApplicationTests {

	@Autowired
	private MenuService menuService;

	@Autowired
	private AuthService authService;

	@Autowired
	private OrderAndBillingService orderService;

	@Autowired
	private PaymentService paymentService;

	@Autowired
	private FeedbackAndReservationService feedbackAndReservationService;

	@Autowired
	private NotificationLogRepository notificationLogRepository;

	@Autowired
	private CafeSettingsRepository settingsRepository;

	@Autowired
	private MenuItemRepository menuItemRepository;

	@Autowired
	private GlobalCoffeeCatalogImporter catalogImporter;

	@Autowired
	private CoffeeOriginCatalogImporter originCatalogImporter;

	@Test
	void endToEndOrderUpiBillingGreetingAndFeedbackFlow() {
		// 1. Verify published global coffee, bean, and food items with ingredients (no drafts)
		List<MenuItem> items = menuService.list("ALL", "ALL", "ALL", "ALL", "ALL", "ALL", "ALL", "ALL", false, false, null);
		assertThat(items).hasSizeGreaterThanOrEqualTo(24);
		assertThat(items).allMatch(m -> "PUBLISHED".equals(m.getCatalogStatus()));
		assertThat(items).allMatch(m -> m.getIngredients() != null && !m.getIngredients().isBlank());

		// 1b. Verify repeatable catalog import adds zero duplicates and preserves existing prices/stock
		var summary = catalogImporter.importCatalog();
		assertThat(summary.newlyInsertedPublished()).isZero();
		assertThat(summary.newlyInsertedDraft()).isZero();

		var originSummary = originCatalogImporter.importOriginsAndVarieties();
		assertThat(originSummary.varietiesInserted()).isZero();
		assertThat(originSummary.originsInserted()).isZero();
		assertThat(originSummary.beanSkusMatched()).isGreaterThanOrEqualTo(6);
		assertThat(originSummary.originProfilesCount()).isGreaterThanOrEqualTo(40);
		assertThat(originSummary.varietiesCount()).isGreaterThanOrEqualTo(20);

		// 1c. Verify accent-insensitive search ("ca phe") & alias search and unapproved price ordering block
		List<MenuItem> accentMatch = menuService.list("GLOBAL_COFFEE", "ALL", "ALL", "ALL", "ALL", "ALL", "ALL", "ALL", false, false, "ca phe");
		assertThat(accentMatch).extracting(MenuItem::getSlug).contains("vietnamese-ca-phe-sua-da", "ca-phe-trung");

		List<MenuItem> aliasMatch = menuService.list("GLOBAL_COFFEE", "ALL", "ALL", "ALL", "ALL", "ALL", "ALL", "ALL", false, false, "phenti hui");
		assertThat(aliasMatch).extracting(MenuItem::getSlug).contains("indian-beaten-coffee");
		MenuItem unapproved = aliasMatch.stream().filter(m -> m.getSlug().equals("indian-beaten-coffee")).findFirst().orElseThrow();
		assertThat(unapproved.getPriceInr()).isNull();
		assertThat(unapproved.getIsAvailable()).isFalse();

		// 2. Register a customer and verify AUR-CUST ID + welcome greeting log
		String uniqueSuffix = String.valueOf(System.nanoTime());
		AuthResponse reg = authService.register(new RegisterRequest(
			"Aarav Mehta",
			"aarav." + uniqueSuffix + "@example.com",
			"+9198765" + uniqueSuffix.substring(uniqueSuffix.length() - 5),
			"SecretPass@123",
			"SG Highway, Ahmedabad"
		));
		assertThat(reg.customer().customerCode()).startsWith("AUR-CUST-");
		assertThat(reg.token()).isNotBlank();

		// 3. Configure UPI ID in settings for test and create an order
		CafeSettings settings = settingsRepository.findById(1L).orElseThrow();
		settings.setUpiId("aurevo@okaxis");
		settingsRepository.save(settings);

		MenuItem coffee = items.get(0);
		OrderDto order = orderService.createOrder(
			new CreateOrderRequest(
				null,
				null,
				"DINE_IN",
				"T-02",
				null,
				"Extra hot",
				List.of(new OrderItemInput(coffee.getId(), 2, "Oat Milk"))
			),
			new AuthenticatedUser(reg.customer().id(), reg.customer().email(), reg.customer().customerCode(), "CUSTOMER")
		);
		assertThat(order.orderCode()).startsWith("AUR-ORD-");
		assertThat(order.subtotalInr()).isEqualByComparingTo(coffee.getPriceInr().multiply(BigDecimal.valueOf(2)));
		assertThat(order.totalInr()).isGreaterThan(order.subtotalInr());

		// 4. Initiate UPI QR, submit UTR, and verify as Admin -> issues sequential invoice + logs greetings
		UpiInitResponse upi = paymentService.initiateUpiPayment(order.orderCode());
		assertThat(upi.upiConfigured()).isTrue();
		assertThat(upi.upiUri()).contains("upi://pay?pa=aurevo%40okaxis");

		paymentService.submitUpiUtr(order.orderCode(), "432198765432");
		InvoiceDto invoice = paymentService.adminVerifyUpiPayment(order.id());
		assertThat(invoice.invoiceNumber()).startsWith("AUR-INV-");
		assertThat(invoice.paymentReference()).isEqualTo("UPI-UTR-432198765432");
		assertThat(notificationLogRepository.findByOrderIdOrderByCreatedAtDesc(order.id())).hasSize(2);

		// 4b. Repeat verification returns exact same invoice & verify PDF + ownership isolation
		InvoiceDto repeated = paymentService.adminVerifyUpiPayment(order.id());
		assertThat(repeated.invoiceNumber()).isEqualTo(invoice.invoiceNumber());

		AuthenticatedUser cust1 = new AuthenticatedUser(reg.customer().id(), reg.customer().email(), reg.customer().customerCode(), "CUSTOMER");
		byte[] pdf = orderService.generateInvoicePdf(invoice.invoiceNumber(), cust1);
		assertThat(new String(pdf, 0, 5)).isEqualTo("%PDF-");

		AuthResponse reg2 = authService.register(new RegisterRequest(
			"Second Customer",
			"second." + uniqueSuffix + "@example.com",
			"+9198766" + uniqueSuffix.substring(uniqueSuffix.length() - 5),
			"SecretPass@123",
			"CG Road"
		));
		AuthenticatedUser cust2 = new AuthenticatedUser(reg2.customer().id(), reg2.customer().email(), reg2.customer().customerCode(), "CUSTOMER");
		org.junit.jupiter.api.Assertions.assertThrows(
			org.springframework.web.server.ResponseStatusException.class,
			() -> orderService.getInvoiceByNumber(invoice.invoiceNumber(), cust2)
		);
		org.junit.jupiter.api.Assertions.assertThrows(
			org.springframework.web.server.ResponseStatusException.class,
			() -> orderService.getInvoiceByNumber(invoice.invoiceNumber(), null)
		);

		// 5. Submit feedback and table reservation
		Map<String, Object> fb = feedbackAndReservationService.submitFeedback(
			new FeedbackRequest(order.orderCode(), "Aarav Mehta", reg.customer().email(), 5, 5, 5, "Outstanding Ethiopian pour-over!")
		);
		assertThat(fb.get("rating")).isEqualTo(5);

		var reservation = feedbackAndReservationService.createReservation(
			new ReservationRequest("Aarav Mehta", reg.customer().email(), "+919876543210", 4, OffsetDateTime.now().plusDays(1), "Tasting", "Window seat")
		);
		assertThat(reservation.getReservationCode()).startsWith("AUR-RES-");
	}
}
