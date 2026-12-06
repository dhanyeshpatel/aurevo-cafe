package com.aurevocafe.backend.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.Year;

@Repository
public class SequenceRepository {

    private final JdbcTemplate jdbcTemplate;

    public SequenceRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public String nextCustomerCode() {
        Long seq = jdbcTemplate.queryForObject("SELECT nextval('customer_code_seq')", Long.class);
        return String.format("AUR-CUST-%05d", seq);
    }

    public String nextOrderCode() {
        Long seq = jdbcTemplate.queryForObject("SELECT nextval('order_code_seq')", Long.class);
        return String.format("AUR-ORD-%d-%05d", Year.now().getValue(), seq);
    }

    public String nextInvoiceNumber() {
        Long seq = jdbcTemplate.queryForObject("SELECT nextval('invoice_seq')", Long.class);
        return String.format("AUR-INV-%d-%05d", Year.now().getValue(), seq);
    }

    public String nextReservationCode() {
        Long seq = jdbcTemplate.queryForObject("SELECT nextval('reservation_code_seq')", Long.class);
        return String.format("AUR-RES-%d-%05d", Year.now().getValue(), seq);
    }
}
