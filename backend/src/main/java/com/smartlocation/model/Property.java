package com.smartlocation.model;

import com.smartlocation.model.enums.PropertyStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "properties")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Property {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le titre est obligatoire")
    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @NotBlank(message = "L'adresse est obligatoire")
    @Column(nullable = false)
    private String address;

    @NotBlank(message = "La ville est obligatoire")
    @Column(nullable = false)
    private String city;

    private String neighborhood;

    @Positive(message = "Le prix doit être positif")
    @Column(nullable = false)
    private BigDecimal price;

    @Positive(message = "La surface doit être positive")
    private Double surface;

    @Positive(message = "Le nombre de pièces doit être positif")
    private Integer rooms;

    private Integer bathrooms;

    @Column(columnDefinition = "JSON")
    private String photos;

    @Column(columnDefinition = "JSON")
    private String equipments;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PropertyStatus status = PropertyStatus.LIBRE;

    @Builder.Default
    @Column(nullable = false)
    private boolean moderated = false;

    @Builder.Default
    private int viewCount = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
