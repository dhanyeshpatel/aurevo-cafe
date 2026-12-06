package com.aurevocafe.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "aurevo")
public class AppProperties {

    private String jwtSecret;
    private long jwtExpirationMs = 604800000L;
    private String frontendUrl = "http://localhost:3000";
    private String adminSeedEmail;
    private String adminSeedPassword;
    private String upiId = "";
    private String upiName = "AUREVO CAFE";
    private String gstin;
    private String address;
    private String phone;
    private String email;
    private String razorpayKeyId = "";
    private String razorpayKeySecret = "";
    private String razorpayWebhookSecret = "";
    private String mailFrom = "concierge@aurevocafe.com";
    private boolean notificationsDeliveryEnabled = true;
    private String smsProvider = "FAST2SMS";
    private String fast2smsApiKey = "";

    public String getJwtSecret() { return jwtSecret; }
    public void setJwtSecret(String jwtSecret) { this.jwtSecret = jwtSecret; }

    public long getJwtExpirationMs() { return jwtExpirationMs; }
    public void setJwtExpirationMs(long jwtExpirationMs) { this.jwtExpirationMs = jwtExpirationMs; }

    public String getFrontendUrl() { return frontendUrl; }
    public void setFrontendUrl(String frontendUrl) { this.frontendUrl = frontendUrl; }

    public String getAdminSeedEmail() { return adminSeedEmail; }
    public void setAdminSeedEmail(String adminSeedEmail) { this.adminSeedEmail = adminSeedEmail; }

    public String getAdminSeedPassword() { return adminSeedPassword; }
    public void setAdminSeedPassword(String adminSeedPassword) { this.adminSeedPassword = adminSeedPassword; }

    public String getUpiId() { return upiId; }
    public void setUpiId(String upiId) { this.upiId = upiId; }

    public String getUpiName() { return upiName; }
    public void setUpiName(String upiName) { this.upiName = upiName; }

    public String getGstin() { return gstin; }
    public void setGstin(String gstin) { this.gstin = gstin; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRazorpayKeyId() { return razorpayKeyId; }
    public void setRazorpayKeyId(String razorpayKeyId) { this.razorpayKeyId = razorpayKeyId; }

    public String getRazorpayKeySecret() { return razorpayKeySecret; }
    public void setRazorpayKeySecret(String razorpayKeySecret) { this.razorpayKeySecret = razorpayKeySecret; }

    public String getRazorpayWebhookSecret() { return razorpayWebhookSecret; }
    public void setRazorpayWebhookSecret(String razorpayWebhookSecret) { this.razorpayWebhookSecret = razorpayWebhookSecret; }

    public String getMailFrom() { return mailFrom; }
    public void setMailFrom(String mailFrom) { this.mailFrom = mailFrom; }

    public boolean isNotificationsDeliveryEnabled() { return notificationsDeliveryEnabled; }
    public void setNotificationsDeliveryEnabled(boolean notificationsDeliveryEnabled) { this.notificationsDeliveryEnabled = notificationsDeliveryEnabled; }

    public String getSmsProvider() { return smsProvider; }
    public void setSmsProvider(String smsProvider) { this.smsProvider = smsProvider; }

    public String getFast2smsApiKey() { return fast2smsApiKey; }
    public void setFast2smsApiKey(String fast2smsApiKey) { this.fast2smsApiKey = fast2smsApiKey; }
}
