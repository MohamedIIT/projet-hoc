package com.smartlocation.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class PropertyDTO {

    private Long id;

    @NotBlank(message = "Le titre est obligatoire")
    private String title;

    private String description;

    @NotBlank(message = "L'adresse est obligatoire")
    private String address;

    @NotBlank(message = "La ville est obligatoire")
    private String city;

    private String neighborhood;

    @Positive(message = "Le prix doit être positif")
    private BigDecimal price;

    private Double surface;
    private Integer rooms;
    private Integer bathrooms;
    private List<String> photos;
    private List<String> equipments;
    private String status;
    private Long ownerId;
    private String ownerName;
    private int viewCount;
    private String createdAt;
}
