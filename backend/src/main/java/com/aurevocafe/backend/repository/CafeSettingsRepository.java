package com.aurevocafe.backend.repository;

import com.aurevocafe.backend.entity.CafeSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CafeSettingsRepository extends JpaRepository<CafeSettings, Long> {
}
