package com.aurevocafe.backend.repository;

import com.aurevocafe.backend.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByEmailIgnoreCase(String email);
    Optional<Customer> findByMobile(String mobile);
    Optional<Customer> findByCustomerCodeIgnoreCase(String customerCode);
    List<Customer> findAllByOrderByCreatedAtDesc();
}
