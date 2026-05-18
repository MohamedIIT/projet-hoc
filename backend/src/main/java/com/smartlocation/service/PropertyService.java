package com.smartlocation.service;

import com.smartlocation.dto.PropertyDTO;
import com.smartlocation.model.Property;
import com.smartlocation.model.User;
import com.smartlocation.model.enums.PropertyStatus;
import com.smartlocation.repository.PropertyRepository;
import com.smartlocation.repository.ReservationRepository;
import com.smartlocation.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final ReservationRepository reservationRepository;
    private final ObjectMapper objectMapper;

    public List<Property> getAllProperties() {
        return propertyRepository.findAll();
    }

    public Property getPropertyById(Long id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bien non trouvé"));
        property.setViewCount(property.getViewCount() + 1);
        propertyRepository.save(property);
        return property;
    }

    public List<Property> getPropertiesByOwner(Long ownerId) {
        return propertyRepository.findByOwnerId(ownerId);
    }

    public List<Property> getAvailableProperties() {
        return propertyRepository.findByStatus(PropertyStatus.LIBRE);
    }

    public List<Property> searchProperties(String city, BigDecimal minPrice, BigDecimal maxPrice, Integer minRooms) {
        return propertyRepository.searchProperties(city, minPrice, maxPrice, minRooms);
    }

    public Property createProperty(PropertyDTO dto) {
        User owner = userRepository.findById(dto.getOwnerId())
                .orElseThrow(() -> new RuntimeException("Propriétaire non trouvé"));

        Property property = Property.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .address(dto.getAddress())
                .city(dto.getCity())
                .neighborhood(dto.getNeighborhood())
                .price(dto.getPrice())
                .surface(dto.getSurface())
                .rooms(dto.getRooms())
                .bathrooms(dto.getBathrooms())
                .status(PropertyStatus.LIBRE)
                .owner(owner)
                .build();

        try {
            if (dto.getPhotos() != null) {
                property.setPhotos(objectMapper.writeValueAsString(dto.getPhotos()));
            }
            if (dto.getEquipments() != null) {
                property.setEquipments(objectMapper.writeValueAsString(dto.getEquipments()));
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Erreur de sérialisation JSON", e);
        }

        return propertyRepository.save(property);
    }

    public Property updateProperty(Long id, PropertyDTO dto) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bien non trouvé"));

        property.setTitle(dto.getTitle());
        property.setDescription(dto.getDescription());
        property.setAddress(dto.getAddress());
        property.setCity(dto.getCity());
        property.setNeighborhood(dto.getNeighborhood());
        property.setPrice(dto.getPrice());
        property.setSurface(dto.getSurface());
        property.setRooms(dto.getRooms());
        property.setBathrooms(dto.getBathrooms());

        if (dto.getStatus() != null) {
            property.setStatus(PropertyStatus.valueOf(dto.getStatus()));
        }

        try {
            if (dto.getPhotos() != null) {
                property.setPhotos(objectMapper.writeValueAsString(dto.getPhotos()));
            }
            if (dto.getEquipments() != null) {
                property.setEquipments(objectMapper.writeValueAsString(dto.getEquipments()));
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Erreur de sérialisation JSON", e);
        }

        return propertyRepository.save(property);
    }

    public Property moderateProperty(Long id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bien non trouvé"));
        property.setModerated(true);
        return propertyRepository.save(property);
    }

    public void deleteProperty(Long id) {
        // Delete reservations first to avoid FK constraint error
        reservationRepository.deleteAll(reservationRepository.findByPropertyId(id));
        propertyRepository.deleteById(id);
    }
}
