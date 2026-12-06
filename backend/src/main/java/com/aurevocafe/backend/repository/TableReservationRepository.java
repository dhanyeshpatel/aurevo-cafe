package com.aurevocafe.backend.repository;

import com.aurevocafe.backend.entity.TableReservation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TableReservationRepository extends JpaRepository<TableReservation, Long> {
    List<TableReservation> findAllByOrderByReservationDatetimeDesc();
}
