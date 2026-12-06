package com.aurevocafe.backend.service;

import com.aurevocafe.backend.config.AppProperties;
import com.aurevocafe.backend.entity.Customer;
import com.aurevocafe.backend.entity.Invoice;
import com.aurevocafe.backend.entity.NotificationLog;
import com.aurevocafe.backend.entity.Order;
import com.aurevocafe.backend.repository.NotificationLogRepository;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Service
public class NotificationService {

    private final JavaMailSender mailSender;
    private final NotificationLogRepository logRepository;
    private final AppProperties properties;
    private final RestClient restClient;
    private final String smtpUsername;
    private final String smtpPassword;

    public NotificationService(
        JavaMailSender mailSender,
        NotificationLogRepository logRepository,
        AppProperties properties,
        @Value("${spring.mail.username:}") String smtpUsername,
        @Value("${spring.mail.password:}") String smtpPassword
    ) {
        this.mailSender = mailSender;
        this.logRepository = logRepository;
        this.properties = properties;
        this.smtpUsername = smtpUsername;
        this.smtpPassword = smtpPassword;
        this.restClient = RestClient.create();
    }

    public void sendWelcomeGreeting(Customer customer) {
        String subject = "Welcome to AUREVO CAFE — Your Customer ID " + customer.getCustomerCode();
        String feedbackUrl = properties.getFrontendUrl() + "/feedback";
        String html = """
            <div style="font-family:Georgia,serif;background:#fbf7f0;color:#231710;padding:28px;border:1px solid #d9c5a3;max-width:600px;margin:auto;">
              <h1 style="margin:0;color:#231710;letter-spacing:2px;">AUREVO CAFE</h1>
              <p style="color:#8b5e34;margin-top:4px;">Global Single-Estate Roastery & Artisanal Patisserie</p>
              <hr style="border:none;border-top:1px solid #e5d5b9;margin:18px 0;" />
              <p>Namaste <strong>%s</strong>,</p>
              <p>Welcome to AUREVO CAFE! Your official Customer ID is <strong>%s</strong>.</p>
              <p>Every brew from Chikmagalur to Ethiopia and our freshly baked patisserie is crafted to order for you.</p>
              <p style="margin-top:20px;">Share your experience anytime: <a href="%s" style="color:#8b5e34;">Leave Feedback</a></p>
              <p style="font-size:12px;color:#6c584c;margin-top:24px;">Warm regards,<br/>Team AUREVO CAFE • %s</p>
            </div>
            """.formatted(escapeHtml(customer.getFullName()), customer.getCustomerCode(), feedbackUrl, escapeHtml(properties.getPhone()));

        String sms = "Namaste " + customer.getFullName() + "! Welcome to AUREVO CAFE. Your Customer ID: "
            + customer.getCustomerCode() + ". Share feedback: " + feedbackUrl;

        dispatchEmail(customer, null, customer.getEmail(), subject, html);
        dispatchSms(customer, null, customer.getMobile(), sms);
    }

    public void sendOrderPaidAndFeedbackGreeting(Customer customer, Order order, Invoice invoice) {
        String feedbackUrl = properties.getFrontendUrl() + "/feedback?order=" + order.getOrderCode();
        String invoiceUrl = properties.getFrontendUrl() + "/invoice/" + invoice.getInvoiceNumber();
        String subject = "Thank You from AUREVO CAFE • Invoice " + invoice.getInvoiceNumber();

        String html = """
            <div style="font-family:Georgia,serif;background:#fbf7f0;color:#231710;padding:28px;border:1px solid #d9c5a3;max-width:600px;margin:auto;">
              <h1 style="margin:0;color:#231710;letter-spacing:2px;">AUREVO CAFE</h1>
              <p style="color:#8b5e34;margin-top:4px;">Official Order Confirmation &amp; Greeting</p>
              <hr style="border:none;border-top:1px solid #e5d5b9;margin:18px 0;" />
              <p>Warm greetings <strong>%s</strong> (ID: <strong>%s</strong>),</p>
              <p>Thank you for your order <strong>%s</strong>! Your payment of <strong>INR %s</strong> is verified.</p>
              <p><strong>Official Tax Invoice:</strong> %s</p>
              <p style="margin:18px 0;">
                <a href="%s" style="background:#231710;color:#fbf7f0;padding:10px 18px;text-decoration:none;border-radius:4px;margin-right:10px;">View Tax Invoice</a>
                <a href="%s" style="background:#8b5e34;color:#ffffff;padding:10px 18px;text-decoration:none;border-radius:4px;">Share Your Feedback</a>
              </p>
              <p style="font-size:13px;color:#5a4638;">We would love to hear how your coffee and pairing tasted today!</p>
              <p style="font-size:12px;color:#6c584c;margin-top:24px;">Brewed with craft,<br/>Team AUREVO CAFE • %s</p>
            </div>
            """.formatted(
                escapeHtml(customer.getFullName()),
                customer.getCustomerCode(),
                order.getOrderCode(),
                invoice.getGrandTotalInr().toPlainString(),
                invoice.getInvoiceNumber(),
                invoiceUrl,
                feedbackUrl,
                escapeHtml(properties.getPhone())
            );

        String sms = "Thank you " + customer.getFullName() + " for visiting AUREVO CAFE! Invoice "
            + invoice.getInvoiceNumber() + " (INR " + invoice.getGrandTotalInr().toPlainString()
            + ") confirmed. Rate your brew: " + feedbackUrl;

        dispatchEmail(customer, order, customer.getEmail(), subject, html);
        dispatchSms(customer, order, customer.getMobile(), sms);
    }

    private void dispatchEmail(Customer customer, Order order, String toEmail, String subject, String htmlBody) {
        NotificationLog log = new NotificationLog();
        log.setCustomer(customer);
        log.setOrder(order);
        log.setChannel("EMAIL");
        log.setRecipient(toEmail);
        log.setSubject(subject);
        log.setMessageBody(htmlBody);

        if (!properties.isNotificationsDeliveryEnabled()) {
            log.setDeliveryStatus("PENDING_PROVIDER_KEY");
            log.setProviderResponse("Email delivery disabled in test mode");
            logRepository.save(log);
            return;
        }

        if (smtpUsername == null || smtpUsername.isBlank() || smtpPassword == null || smtpPassword.isBlank()) {
            log.setDeliveryStatus("PENDING_PROVIDER_KEY");
            log.setProviderResponse("SMTP_USERNAME or SMTP_PASSWORD not configured in .env");
            logRepository.save(log);
            return;
        }

        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom(properties.getMailFrom());
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(msg);
            log.setDeliveryStatus("SENT");
            log.setProviderResponse("SMTP accepted message");
        } catch (Exception ex) {
            log.setDeliveryStatus("FAILED");
            log.setProviderResponse(ex.getMessage());
        }
        logRepository.save(log);
    }

    private void dispatchSms(Customer customer, Order order, String mobile, String message) {
        NotificationLog log = new NotificationLog();
        log.setCustomer(customer);
        log.setOrder(order);
        log.setChannel("SMS");
        log.setRecipient(mobile);
        log.setSubject("AUREVO CAFE SMS Greeting");
        log.setMessageBody(message);

        if (!properties.isNotificationsDeliveryEnabled()) {
            log.setDeliveryStatus("PENDING_PROVIDER_KEY");
            log.setProviderResponse("SMS delivery disabled in test mode");
            logRepository.save(log);
            return;
        }

        String provider = properties.getSmsProvider() != null ? properties.getSmsProvider().trim().toUpperCase() : "FAST2SMS";
        String apiKey = properties.getFast2smsApiKey();

        if ("TEXTBELT".equals(provider)) {
            String digits = mobile.replaceAll("[^0-9]", "");
            String e164 = digits.length() == 10 ? "+91" + digits : "+" + digits;
            try {
                String response = restClient.post()
                    .uri("https://textbelt.com/text")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                        "phone", e164,
                        "message", message,
                        "key", (apiKey != null && !apiKey.isBlank()) ? apiKey : "textbelt"
                    ))
                    .retrieve()
                    .body(String.class);
                boolean ok = response != null && response.contains("\"success\":true");
                log.setDeliveryStatus(ok ? "SENT" : "FAILED");
                log.setProviderResponse(response != null ? response : "No response");
            } catch (Exception ex) {
                log.setDeliveryStatus("FAILED");
                log.setProviderResponse(ex.getMessage());
            }
            logRepository.save(log);
            return;
        }

        if (apiKey == null || apiKey.isBlank()) {
            log.setDeliveryStatus("PENDING_PROVIDER_KEY");
            log.setProviderResponse("Add free FAST2SMS_API_KEY (or SMS_PROVIDER=TEXTBELT) in .env, or use 1-click WhatsApp in Admin");
            logRepository.save(log);
            return;
        }

        String normalized = mobile.replaceAll("[^0-9]", "");
        if (normalized.length() > 10 && normalized.startsWith("91")) {
            normalized = normalized.substring(normalized.length() - 10);
        }

        try {
            String response = restClient.post()
                .uri("https://www.fast2sms.com/dev/bulkV2")
                .header("authorization", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of(
                    "route", "q",
                    "message", message,
                    "numbers", normalized
                ))
                .retrieve()
                .body(String.class);
            log.setDeliveryStatus("SENT");
            log.setProviderResponse(response != null ? response : "OK");
        } catch (Exception ex) {
            log.setDeliveryStatus("FAILED");
            log.setProviderResponse(ex.getMessage());
        }
        logRepository.save(log);
    }

    private String escapeHtml(String value) {
        if (value == null) return "";
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
