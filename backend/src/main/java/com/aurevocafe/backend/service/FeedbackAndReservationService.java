package com.aurevocafe.backend.service;

import com.aurevocafe.backend.dto.ApiDtos.FeedbackRequest;
import com.aurevocafe.backend.dto.ApiDtos.ReservationRequest;
import com.aurevocafe.backend.entity.Feedback;
import com.aurevocafe.backend.entity.Order;
import com.aurevocafe.backend.entity.TableReservation;
import com.aurevocafe.backend.repository.FeedbackRepository;
import com.aurevocafe.backend.repository.OrderRepository;
import com.aurevocafe.backend.repository.SequenceRepository;
import com.aurevocafe.backend.repository.TableReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class FeedbackAndReservationService {

    private final FeedbackRepository feedbackRepository;
    private final OrderRepository orderRepository;
    private final TableReservationRepository reservationRepository;
    private final SequenceRepository sequenceRepository;

    public FeedbackAndReservationService(
        FeedbackRepository feedbackRepository,
        OrderRepository orderRepository,
        TableReservationRepository reservationRepository,
        SequenceRepository sequenceRepository
    ) {
        this.feedbackRepository = feedbackRepository;
        this.orderRepository = orderRepository;
        this.reservationRepository = reservationRepository;
        this.sequenceRepository = sequenceRepository;
    }

    @Transactional
    public Map<String, Object> submitFeedback(FeedbackRequest req) {
        Feedback fb = new Feedback();
        fb.setCustomerName(req.customerName().trim());
        fb.setCustomerEmail(req.customerEmail());
        fb.setRating(req.rating());
        fb.setBrewQualityRating(req.brewQualityRating());
        fb.setServiceRating(req.serviceRating());
        fb.setComment(req.comment().trim());

        if (req.orderCode() != null && !req.orderCode().isBlank()) {
            Order order = orderRepository.findByOrderCode(req.orderCode().trim()).orElse(null);
            if (order != null) {
                fb.setOrder(order);
                fb.setCustomer(order.getCustomer());
            }
        }
        Feedback saved = feedbackRepository.save(fb);
        return Map.of(
            "id", saved.getId(),
            "customerName", saved.getCustomerName(),
            "rating", saved.getRating(),
            "comment", saved.getComment(),
            "createdAt", saved.getCreatedAt().toString()
        );
    }

    public List<Map<String, Object>> listFeedback() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(f -> Map.<String, Object>of(
                "id", f.getId(),
                "customerName", f.getCustomerName(),
                "rating", f.getRating(),
                "brewQualityRating", f.getBrewQualityRating() != null ? f.getBrewQualityRating() : f.getRating(),
                "serviceRating", f.getServiceRating() != null ? f.getServiceRating() : f.getRating(),
                "comment", f.getComment(),
                "createdAt", f.getCreatedAt().toString()
            ))
            .toList();
    }

    @Transactional
    public TableReservation createReservation(ReservationRequest req) {
        TableReservation r = new TableReservation();
        r.setReservationCode(sequenceRepository.nextReservationCode());
        r.setGuestName(req.guestName().trim());
        r.setGuestEmail(req.guestEmail().trim().toLowerCase());
        r.setGuestMobile(req.guestMobile().trim());
        r.setPartySize(req.partySize());
        r.setReservationDatetime(req.reservationDatetime());
        r.setOccasion(req.occasion());
        r.setNotes(req.notes());
        r.setStatus("CONFIRMED");
        return reservationRepository.save(r);
    }
}
