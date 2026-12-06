package com.aurevocafe.backend.repository;

import com.aurevocafe.backend.entity.NotificationLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, Long> {
    List<NotificationLog> findTop100ByOrderByCreatedAtDesc();
    List<NotificationLog> findByOrderIdOrderByCreatedAtDesc(Long orderId);
}
