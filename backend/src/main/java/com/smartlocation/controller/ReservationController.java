package com.smartlocation.controller;

import com.smartlocation.model.Reservation;
import com.smartlocation.model.enums.ReservationStatus;
import com.smartlocation.service.ReservationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @GetMapping
    public ResponseEntity<List<Reservation>> getAllReservations() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Reservation> getReservationById(@PathVariable Long id) {
        return ResponseEntity.ok(reservationService.getReservationById(id));
    }

    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<List<Reservation>> getReservationsByTenant(@PathVariable Long tenantId) {
        return ResponseEntity.ok(reservationService.getReservationsByTenant(tenantId));
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<Reservation>> getReservationsByOwner(@PathVariable Long ownerId) {
        return ResponseEntity.ok(reservationService.getReservationsByOwner(ownerId));
    }

    @PostMapping
    public ResponseEntity<Reservation> createReservation(
            @RequestBody Reservation reservation,
            @RequestParam Long propertyId,
            @RequestParam Long tenantId) {
        return ResponseEntity.ok(reservationService.createReservation(reservation, propertyId, tenantId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Reservation> updateStatus(
            @PathVariable Long id,
            @RequestParam ReservationStatus status) {
        return ResponseEntity.ok(reservationService.updateReservationStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReservation(@PathVariable Long id) {
        reservationService.deleteReservation(id);
        return ResponseEntity.noContent().build();
    }
}
