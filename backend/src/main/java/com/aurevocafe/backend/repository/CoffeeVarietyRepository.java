package com.aurevocafe.backend.repository;

import com.aurevocafe.backend.entity.CoffeeVariety;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CoffeeVarietyRepository extends JpaRepository<CoffeeVariety, Long> {
    Optional<CoffeeVariety> findBySlug(String slug);
    List<CoffeeVariety> findAllByOrderByNameAsc();
}
