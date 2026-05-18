package com.smartlocation.service;

import com.smartlocation.model.Reservation;
import com.smartlocation.model.Property;
import com.smartlocation.model.User;
import com.smartlocation.model.enums.ReservationStatus;
import com.smartlocation.repository.PropertyRepository;
import com.smartlocation.repository.ReservationRepository;
import com.smartlocation.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    public Reservation getReservationById(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));
    }

    public List<Reservation> getReservationsByTenant(Long tenantId) {
        return reservationRepository.findByTenantId(tenantId);
    }

    public List<Reservation> getReservationsByOwner(Long ownerId) {
        return reservationRepository.findByPropertyOwnerId(ownerId);
    }

    public Reservation createReservation(Reservation reservation, Long propertyId, Long tenantId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Bien non trouvé"));
        User tenant = userRepository.findById(tenantId)
                .orElseThrow(() -> new RuntimeException("Locataire non trouvé"));

        reservation.setProperty(property);
        reservation.setTenant(tenant);
        reservation.setStatus(ReservationStatus.EN_ATTENTE);

        return reservationRepository.save(reservation);
    }

    public Reservation updateReservationStatus(Long id, ReservationStatus status) {
        Reservation reservation = getReservationById(id);
        reservation.setStatus(status);
        return reservationRepository.save(reservation);
    }

    public void deleteReservation(Long id) {
        reservationRepository.deleteById(id);
    }
}
