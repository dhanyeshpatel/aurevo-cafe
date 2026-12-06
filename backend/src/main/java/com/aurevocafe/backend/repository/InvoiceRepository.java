package com.aurevocafe.backend.repository;

import com.aurevocafe.backend.entity.Invoice;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    @EntityGraph(attributePaths = {"order", "order.items"})
    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);

    @EntityGraph(attributePaths = {"order", "order.items"})
    Optional<Invoice> findByOrderId(Long orderId);

    List<Invoice> findByCustomerIdOrderByIssuedAtDesc(Long customerId);
}
