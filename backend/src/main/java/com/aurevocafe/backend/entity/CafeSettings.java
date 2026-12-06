package com.aurevocafe.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "cafe_settings")
public class CafeSettings {

    @Id
    private Long id;

    @Column(name = "cafe_name", nullable = false, length = 120)
    private String cafeName = "AUREVO CAFE";

    @Column(nullable = false, length = 220)
    private String tagline;

    @Column(nullable = false, length = 32)
    private String gstin;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String address;

    @Column(nullable = false, length = 30)
    private String phone;

    @Column(nullable = false, length = 180)
    private String email;

    @Column(name = "upi_id", nullable = false, length = 120)
    private String upiId = "";

    @Column(name = "upi_merchant_name", nullable = false, length = 120)
    private String upiMerchantName = "AUREVO CAFE";

    @Column(name = "gst_rate_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal gstRatePercent = new BigDecimal("5.00");

    @Column(name = "delivery_fee_inr", nullable = false, precision = 10, scale = 2)
    private BigDecimal deliveryFeeInr = new BigDecimal("45.00");

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCafeName() { return cafeName; }
    public void setCafeName(String cafeName) { this.cafeName = cafeName; }

    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }

    public String getGstin() { return gstin; }
    public void setGstin(String gstin) { this.gstin = gstin; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getUpiId() { return upiId; }
    public void setUpiId(String upiId) { this.upiId = upiId; }

    public String getUpiMerchantName() { return upiMerchantName; }
    public void setUpiMerchantName(String upiMerchantName) { this.upiMerchantName = upiMerchantName; }

    public BigDecimal getGstRatePercent() { return gstRatePercent; }
    public void setGstRatePercent(BigDecimal gstRatePercent) { this.gstRatePercent = gstRatePercent; }

    public BigDecimal getDeliveryFeeInr() { return deliveryFeeInr; }
    public void setDeliveryFeeInr(BigDecimal deliveryFeeInr) { this.deliveryFeeInr = deliveryFeeInr; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}
