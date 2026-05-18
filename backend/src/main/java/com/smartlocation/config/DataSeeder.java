package com.smartlocation.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartlocation.model.Property;
import com.smartlocation.model.User;
import com.smartlocation.model.enums.PropertyStatus;
import com.smartlocation.model.enums.Role;
import com.smartlocation.repository.PropertyRepository;
import com.smartlocation.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    @Override
    public void run(String... args) throws Exception {

        // ── Users ──────────────────────────────────────────────────────────────
        if (userRepository.findByEmail("admin@smartlocation.com").isEmpty()) {
            userRepository.save(User.builder()
                    .fullName("Admin Smart-Location")
                    .email("admin@smartlocation.com")
                    .password(passwordEncoder.encode("admin123"))
                    .phone("0050000000")
                    .role(Role.ADMIN).validated(true).active(true).build());
            log.info("✅ Admin: admin@smartlocation.com / admin123");
        }

        User owner1 = userRepository.findByEmail("proprietaire@demo.com").orElseGet(() -> {
            User o = userRepository.save(User.builder()
                    .fullName("Mohamed Ben Ali")
                    .email("proprietaire@demo.com")
                    .password(passwordEncoder.encode("demo123"))
                    .phone("0021671000001")
                    .role(Role.PROPRIETAIRE).validated(true).active(true).build());
            log.info("✅ Owner 1: proprietaire@demo.com / demo123");
            return o;
        });

        User owner2 = userRepository.findByEmail("fatima@demo.com").orElseGet(() -> {
            User o = userRepository.save(User.builder()
                    .fullName("Fatma Trabelsi")
                    .email("fatima@demo.com")
                    .password(passwordEncoder.encode("demo123"))
                    .phone("0021671000002")
                    .role(Role.PROPRIETAIRE).validated(true).active(true).build());
            log.info("✅ Owner 2: fatima@demo.com / demo123");
            return o;
        });

        userRepository.findByEmail("locataire@demo.com").orElseGet(() -> {
            User t = userRepository.save(User.builder()
                    .fullName("Sarra Hamdi")
                    .email("locataire@demo.com")
                    .password(passwordEncoder.encode("demo123"))
                    .phone("0021671000003")
                    .role(Role.LOCATAIRE).validated(true).active(true).build());
            log.info("✅ Tenant: locataire@demo.com / demo123");
            return t;
        });

        // ── Properties (seed only if less than 5 exist) ───────────────────────
        if (propertyRepository.count() < 5) {
            String equip1 = objectMapper.writeValueAsString(
                    List.of("Wi-Fi", "Climatisation", "Parking", "Ascenseur", "Sécurité 24h/24"));
            String equip2 = objectMapper.writeValueAsString(
                    List.of("Wi-Fi", "Cuisine équipée", "Terrasse", "Gardien"));
            String equip3 = objectMapper.writeValueAsString(
                    List.of("Wi-Fi", "Climatisation", "Balcon", "Parking"));
            String equip4 = objectMapper.writeValueAsString(
                    List.of("Wi-Fi", "Parking", "Jardin", "Piscine", "Sécurité"));
            String equip5 = objectMapper.writeValueAsString(
                    List.of("Wi-Fi", "Climatisation", "Cuisine équipée"));
            String equip6 = objectMapper.writeValueAsString(
                    List.of("Wi-Fi", "Parking", "Ascenseur", "Climatisation"));
            String equip7 = objectMapper.writeValueAsString(
                    List.of("Wi-Fi", "Terrasse", "Vue mer", "Climatisation"));
            String equip8 = objectMapper.writeValueAsString(
                    List.of("Wi-Fi", "Jardin", "Parking", "Barbecue"));

            // Prices in Tunisian Dinar (TND)
            List<Property> properties = List.of(

                // ── Tunis ──────────────────────────────────────────────────────
                Property.builder()
                    .title("Appartement S+2 moderne - Les Berges du Lac")
                    .description("Superbe appartement S+2 entièrement rénové, lumineux, dans la prestigieuse zone des Berges du Lac. Standing élevé, proche des ambassades et centres d'affaires.")
                    .address("Rue du Lac Léman, Les Berges du Lac 1")
                    .city("Tunis").neighborhood("Berges du Lac")
                    .price(new BigDecimal("1800")).surface(110.0).rooms(3).bathrooms(2)
                    .equipments(equip1).status(PropertyStatus.LIBRE).moderated(true).owner(owner1).build(),

                Property.builder()
                    .title("Studio meublé - Ennasr")
                    .description("Studio entièrement meublé et équipé, idéal pour étudiant ou jeune professionnel. Proche université et commerces.")
                    .address("Avenue Ennasr 2, Ariana")
                    .city("Tunis").neighborhood("Ennasr")
                    .price(new BigDecimal("650")).surface(42.0).rooms(1).bathrooms(1)
                    .equipments(equip5).status(PropertyStatus.LIBRE).moderated(true).owner(owner2).build(),

                Property.builder()
                    .title("Appartement S+3 - La Marsa")
                    .description("Grand appartement familial S+3 avec deux balcons, vue sur mer. Quartier résidentiel très prisé de La Marsa.")
                    .address("Avenue de la Corniche, La Marsa")
                    .city("Tunis").neighborhood("La Marsa")
                    .price(new BigDecimal("2200")).surface(140.0).rooms(4).bathrooms(2)
                    .equipments(equip2).status(PropertyStatus.LIBRE).moderated(true).owner(owner1).build(),

                Property.builder()
                    .title("S+1 rénové - Ariana Ville")
                    .description("Appartement S+1 rénové proche du centre-ville d'Ariana. Parfait pour jeune couple.")
                    .address("Rue de la Liberté, Ariana Ville")
                    .city("Tunis").neighborhood("Ariana")
                    .price(new BigDecimal("550")).surface(65.0).rooms(2).bathrooms(1)
                    .equipments(equip3).status(PropertyStatus.LIBRE).moderated(true).owner(owner2).build(),

                Property.builder()
                    .title("Villa S+4 avec piscine - La Soukra")
                    .description("Magnifique villa moderne avec piscine, grand jardin paysager et double garage. Résidence sécurisée à La Soukra.")
                    .address("Résidence Les Pins, La Soukra")
                    .city("Tunis").neighborhood("La Soukra")
                    .price(new BigDecimal("5500")).surface(350.0).rooms(5).bathrooms(3)
                    .equipments(equip4).status(PropertyStatus.LIBRE).moderated(true).owner(owner1).build(),

                // ── Sousse ─────────────────────────────────────────────────────
                Property.builder()
                    .title("Appartement S+2 vue mer - Sousse")
                    .description("Magnifique appartement avec vue panoramique sur la mer Méditerranée. Bien entretenu, proche de la plage et du centre-ville.")
                    .address("Boulevard de la Corniche, Sousse")
                    .city("Sousse").neighborhood("La Corniche")
                    .price(new BigDecimal("1400")).surface(95.0).rooms(3).bathrooms(2)
                    .equipments(equip7).status(PropertyStatus.LIBRE).moderated(true).owner(owner2).build(),

                Property.builder()
                    .title("Studio meublé - Centre Sousse")
                    .description("Studio meublé moderne au cœur de Sousse. Accès direct aux transports et administrations.")
                    .address("Avenue Habib Bourguiba, Centre ville")
                    .city("Sousse").neighborhood("Centre ville")
                    .price(new BigDecimal("600")).surface(45.0).rooms(1).bathrooms(1)
                    .equipments(equip5).status(PropertyStatus.LIBRE).moderated(true).owner(owner1).build(),

                // ── Sfax ───────────────────────────────────────────────────────
                Property.builder()
                    .title("Appartement S+2 - Sfax Ville")
                    .description("Appartement S+2 spacieux dans une résidence moderne à Sfax. Proche du centre commercial et des hôpitaux.")
                    .address("Rue Hédi Chaker, Sfax")
                    .city("Sfax").neighborhood("Centre ville")
                    .price(new BigDecimal("900")).surface(85.0).rooms(3).bathrooms(1)
                    .equipments(equip3).status(PropertyStatus.LIBRE).moderated(true).owner(owner2).build(),

                Property.builder()
                    .title("Villa S+3 avec jardin - Sfax")
                    .description("Belle villa avec grand jardin et garage, dans un quartier résidentiel calme de Sfax.")
                    .address("Cité El Habib, Sfax")
                    .city("Sfax").neighborhood("Cité El Habib")
                    .price(new BigDecimal("2500")).surface(220.0).rooms(4).bathrooms(2)
                    .equipments(equip8).status(PropertyStatus.LIBRE).moderated(true).owner(owner1).build(),

                // ── Nabeul / Hammamet ──────────────────────────────────────────
                Property.builder()
                    .title("Appartement S+2 vue mer - Hammamet")
                    .description("Superbe appartement avec terrasse et vue sur la mer à Hammamet. Idéal comme résidence principale ou secondaire.")
                    .address("Zone Touristique, Hammamet")
                    .city("Nabeul").neighborhood("Hammamet")
                    .price(new BigDecimal("1200")).surface(90.0).rooms(3).bathrooms(2)
                    .equipments(equip7).status(PropertyStatus.LIBRE).moderated(true).owner(owner2).build(),

                // ── Monastir ───────────────────────────────────────────────────
                Property.builder()
                    .title("S+1 meublé - Centre Monastir")
                    .description("Appartement S+1 entièrement meublé et équipé dans le centre-ville de Monastir. Idéal pour jeune couple ou professionnel.")
                    .address("Rue du 9 Avril, Monastir")
                    .city("Monastir").neighborhood("Centre ville")
                    .price(new BigDecimal("700")).surface(58.0).rooms(2).bathrooms(1)
                    .equipments(equip5).status(PropertyStatus.LIBRE).moderated(true).owner(owner1).build(),

                // ── Bizerte ────────────────────────────────────────────────────
                Property.builder()
                    .title("Appartement S+2 - Bizerte")
                    .description("Grand appartement familial dans le quartier calme de Bizerte. Proche université et commerces.")
                    .address("Avenue Habib Bourguiba, Bizerte")
                    .city("Bizerte").neighborhood("Centre ville")
                    .price(new BigDecimal("750")).surface(100.0).rooms(3).bathrooms(2)
                    .equipments(equip6).status(PropertyStatus.LIBRE).moderated(true).owner(owner2).build()
            );

            propertyRepository.saveAll(properties);
            log.info("✅ {} propriétés Tunisie créées avec succès.", properties.size());
        }
    }
}
