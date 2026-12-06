package com.aurevocafe.backend.repository;

import com.aurevocafe.backend.entity.CoffeeOrigin;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CoffeeOriginRepository extends JpaRepository<CoffeeOrigin, Long> {
    @EntityGraph(attributePaths = {"varieties"})
    Optional<CoffeeOrigin> findBySlug(String slug);

    @EntityGraph(attributePaths = {"varieties"})
    List<CoffeeOrigin> findAllByOrderByMacroRegionAscCountryAscGrowingRegionAsc();
}
