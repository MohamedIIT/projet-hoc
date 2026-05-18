package com.smartlocation.repository;

import com.smartlocation.model.Reservation;
import com.smartlocation.model.enums.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByTenantId(Long tenantId);

    List<Reservation> findByPropertyId(Long propertyId);

    List<Reservation> findByPropertyOwnerId(Long ownerId);

    List<Reservation> findByStatus(ReservationStatus status);

    long countByStatus(ReservationStatus status);
}
