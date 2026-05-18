package com.smartlocation.controller;

import com.smartlocation.model.User;
import com.smartlocation.model.enums.PropertyStatus;
import com.smartlocation.model.enums.ReservationStatus;
import com.smartlocation.model.enums.Role;
import com.smartlocation.repository.PropertyRepository;
import com.smartlocation.repository.ReservationRepository;
import com.smartlocation.repository.UserRepository;
import com.smartlocation.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final ReservationRepository reservationRepository;
    private final UserService userService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalLocataires", userRepository.countByRole(Role.LOCATAIRE));
        stats.put("totalProprietaires", userRepository.countByRole(Role.PROPRIETAIRE));
        stats.put("totalProperties", propertyRepository.count());
        stats.put("propertiesLibre", propertyRepository.countByStatus(PropertyStatus.LIBRE));
        stats.put("propertiesLoue", propertyRepository.countByStatus(PropertyStatus.LOUE));
        stats.put("totalReservations", reservationRepository.count());
        stats.put("reservationsEnAttente", reservationRepository.countByStatus(ReservationStatus.EN_ATTENTE));
        stats.put("reservationsApprouvees", reservationRepository.countByStatus(ReservationStatus.APPROUVEE));
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/users/pending")
    public ResponseEntity<List<User>> getPendingUsers() {
        return ResponseEntity.ok(userService.getPendingUsers());
    }

    @PutMapping("/users/{id}/validate")
    public ResponseEntity<User> validateUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.validateUser(id));
    }

    @PutMapping("/users/{id}/toggle-active")
    public ResponseEntity<User> toggleUserActive(@PathVariable Long id) {
        return ResponseEntity.ok(userService.toggleUserActive(id));
    }
}
