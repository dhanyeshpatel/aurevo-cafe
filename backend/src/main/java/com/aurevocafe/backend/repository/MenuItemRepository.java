package com.aurevocafe.backend.repository;

import com.aurevocafe.backend.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    Optional<MenuItem> findBySlug(String slug);
    List<MenuItem> findAllByOrderByIsFeaturedDescIdAsc();
    List<MenuItem> findByCatalogStatusOrderByIsFeaturedDescIdAsc(String catalogStatus);
}
