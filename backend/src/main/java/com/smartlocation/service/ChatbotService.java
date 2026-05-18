package com.smartlocation.service;

import com.smartlocation.model.Property;
import com.smartlocation.model.enums.PropertyStatus;
import com.smartlocation.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatbotService {

    @Value("${groq.api.key:}")
    private String groqApiKey;

    @Value("${groq.api.url:https://api.groq.com/openai/v1/chat/completions}")
    private String groqApiUrl;

    private final WebClient.Builder webClientBuilder;
    private final PropertyRepository propertyRepository;

    // ── System prompt ──────────────────────────────────────────────────────────
    private static final String BASE_SYSTEM_PROMPT = """
            Tu es l'assistant virtuel de Smart-Location, une plateforme immobilière intelligente en Tunisie.

            Tu aides les utilisateurs à :
            - Trouver des biens à louer selon leurs critères (ville, budget en TND, nombre de pièces, quartier)
            - Comprendre les étapes de la location (réservation en ligne, documents nécessaires, paiement sécurisé)
            - Conseiller sur les prix du marché immobilier tunisien basé sur les données RÉELLES de notre plateforme
            - Guider les propriétaires pour publier et gérer leurs biens
            - Expliquer le fonctionnement des réservations

            DONNÉES RÉELLES DE NOTRE MARCHÉ (utilise UNIQUEMENT ces données pour les questions sur les prix et les biens) :
            %s

            Règles strictes :
            - Réponds TOUJOURS en français, de manière professionnelle et amicale
            - La devise est le Dinar Tunisien (TND). N'utilise jamais DA ou DZD.
            - Base tes réponses sur les données RÉELLES ci-dessus, jamais sur des chiffres inventés
            - Si l'utilisateur demande les biens disponibles dans une ville, filtre la liste ci-dessus
            - Si tu suggères un bien, mentionne son titre, prix en TND, quartier et surface
            - Si on te pose des questions hors immobilier, redirige poliment
            """;

    // ══════════════════════════════════════════════════════════════════════════
    // PUBLIC API
    // ══════════════════════════════════════════════════════════════════════════

    public String getResponse(String userMessage) {
        return getResponse(userMessage, Collections.emptyList());
    }

    @SuppressWarnings("unchecked")
    public String getResponse(String userMessage, List<Map<String, String>> history) {

        // Build the real-data context from the DB (always needed)
        String marketContext = buildMarketContext();

        // No API key → use the smart DB-aware fallback
        if (groqApiKey == null || groqApiKey.isBlank()) {
            log.warn("Groq API key not configured – using DB-aware fallback");
            return dbAwareFallback(userMessage, marketContext);
        }

        // ── Call Groq ──────────────────────────────────────────────────────────
        String systemPrompt = String.format(BASE_SYSTEM_PROMPT, marketContext);

        List<Map<String, Object>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", systemPrompt));

        // Trim history to last 12 exchanges
        List<Map<String, String>> trimmedHistory = history.size() > 24
                ? history.subList(history.size() - 24, history.size())
                : history;
        for (Map<String, String> msg : trimmedHistory) {
            messages.add(Map.of("role", msg.get("role"), "content", msg.get("content")));
        }
        messages.add(Map.of("role", "user", "content", userMessage));

        try {
            WebClient webClient = webClientBuilder.build();
            Map<String, Object> body = new HashMap<>();
            body.put("model", "llama-3.3-70b-versatile");
            body.put("messages", messages);
            body.put("temperature", 0.7);
            body.put("max_tokens", 1024);
            body.put("stream", false);

            Map<String, Object> response = webClient.post()
                    .uri(groqApiUrl)
                    .header("Authorization", "Bearer " + groqApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response != null && response.containsKey("choices")) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
                if (!choices.isEmpty()) {
                    Map<String, Object> msg = (Map<String, Object>) choices.get(0).get("message");
                    return (String) msg.get("content");
                }
            }
            return "Je n'ai pas pu traiter votre demande. Veuillez réessayer.";

        } catch (WebClientResponseException e) {
            log.error("Groq API error {}: {}", e.getStatusCode(), e.getResponseBodyAsString());
            return dbAwareFallback(userMessage, marketContext);
        } catch (Exception e) {
            log.error("Unexpected error calling Groq API", e);
            return dbAwareFallback(userMessage, marketContext);
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // DB-AWARE FALLBACK  (all answers come from real DB data)
    // ══════════════════════════════════════════════════════════════════════════

    private String dbAwareFallback(String userMessage, String marketContext) {
        String lower = userMessage.toLowerCase();

        // ── Greeting ──
        if (matches(lower, "bonjour", "salut", "hello", "bonsoir", "salam", "hi")) {
            return "Bonjour ! 👋 Je suis l'assistant Smart-Location.\n\n" +
                   "Je peux vous aider à :\n" +
                   "• 🏠 Trouver un bien à louer\n" +
                   "• 💰 Connaître les prix du marché\n" +
                   "• 📋 Comprendre les démarches de location\n" +
                   "• 🏗️ Publier votre bien\n\n" +
                   "Comment puis-je vous aider ?";
        }

        // ── Prix du marché (from real DB) ──
        if (matches(lower, "prix", "budget", "coût", "tarif", "loyer", "combien", "marché")) {
            return buildPriceAnswer();
        }

        // ── Biens disponibles (from real DB) ──
        if (matches(lower, "disponible", "libre", "cherche", "trouver", "bien", "appartement",
                    "villa", "studio", "maison", "logement", "annonce", "liste")) {
            // Check if a specific city is mentioned
            String cityFilter = detectCity(lower);
            return buildAvailabilityAnswer(cityFilter, lower);
        }

        // ── Réservation ──
        if (matches(lower, "réserver", "réservation", "louer", "comment louer", "étape", "processus")) {
            return "Pour réserver un bien sur Smart-Location :\n\n" +
                   "1. 🔍 Parcourez les biens depuis l'onglet **Accueil**\n" +
                   "2. 📄 Consultez le détail du bien qui vous intéresse\n" +
                   "3. 📅 Cliquez sur **« Réserver »** et choisissez vos dates\n" +
                   "4. 💳 Procédez au **paiement sécurisé**\n" +
                   "5. ✅ Votre réservation est **confirmée instantanément** !\n\n" +
                   "Besoin d'aide pour une étape en particulier ?";
        }

        // ── Documents ──
        if (matches(lower, "document", "pièce", "dossier", "papier", "contrat")) {
            return "📋 Documents généralement requis pour une location :\n\n" +
                   "**Pour le locataire :**\n" +
                   "• Pièce d'identité nationale (CIN)\n" +
                   "• Justificatif de revenus (fiche de paie ou attestation)\n" +
                   "• Caution ou garantie\n\n" +
                   "**Pour le propriétaire :**\n" +
                   "• Titre de propriété\n" +
                   "• Pièce d'identité nationale\n\n" +
                   "_Ces exigences peuvent varier selon le propriétaire._";
        }

        // ── Publier un bien ──
        if (matches(lower, "publier", "ajouter", "mettre en ligne", "poster", "propriétaire")) {
            return "Pour publier votre bien sur Smart-Location :\n\n" +
                   "1. 📝 Connectez-vous avec un compte **PROPRIETAIRE**\n" +
                   "2. ➕ Utilisez l'onglet **« Publier »** dans la navigation\n" +
                   "3. 📸 Remplissez les informations et ajoutez des photos\n" +
                   "4. ✅ Votre annonce sera visible après validation\n\n" +
                   "Votre bien sera exposé à des milliers de locataires potentiels !";
        }

        // ── Équipements ──
        if (matches(lower, "équipement", "meublé", "wifi", "parking", "climatisation", "piscine")) {
            return buildEquipmentAnswer(lower);
        }

        // ── Merci / Satisfaction ──
        if (matches(lower, "merci", "super", "parfait", "excellent", "génial", "bravo")) {
            return "Avec plaisir ! 😊 N'hésitez pas si vous avez d'autres questions.\n" +
                   "Je suis là pour vous aider à trouver le bien idéal sur Smart-Location. 🏠✨";
        }

        // ── Default ──
        return "Je comprends votre demande. Pour mieux vous aider, pourriez-vous préciser :\n\n" +
               "• 📍 La ville souhaitée\n" +
               "• 💰 Votre budget mensuel\n" +
               "• 🏠 Le type de bien (studio, F2, F3, villa…)\n\n" +
               "Avec ces informations, je pourrai vous orienter vers les meilleures offres de notre catalogue.";
    }

    // ══════════════════════════════════════════════════════════════════════════
    // DB QUERY HELPERS
    // ══════════════════════════════════════════════════════════════════════════

    /** Build full market context injected into AI system prompt */
    private String buildMarketContext() {
        try {
            List<Property> available = propertyRepository.findByStatus(PropertyStatus.LIBRE);
            if (available.isEmpty()) {
                return "Aucun bien disponible actuellement sur la plateforme.";
            }

            // Per-city stats
            Map<String, DoubleSummaryStatistics> statsByCity = available.stream()
                    .filter(p -> p.getPrice() != null)
                    .collect(Collectors.groupingBy(
                            Property::getCity,
                            Collectors.summarizingDouble(p -> p.getPrice().doubleValue())
                    ));

            StringBuilder sb = new StringBuilder();

            // Market summary
            sb.append("=== STATISTIQUES DU MARCHÉ (données réelles) ===\n");
            sb.append("Nombre total de biens disponibles : ").append(available.size()).append("\n\n");

            sb.append("Prix par ville :\n");
            statsByCity.entrySet().stream()
                    .sorted(Map.Entry.comparingByKey())
                    .forEach(e -> {
                        DoubleSummaryStatistics s = e.getValue();
                        sb.append(String.format(
                                "• %s : %.0f TND/mois (min) – %.0f TND/mois (max), moyenne %.0f TND/mois (%d bien(s))\n",
                                e.getKey(), s.getMin(), s.getMax(), s.getAverage(), (int) s.getCount()
                        ));
                    });

            // Listing
            sb.append("\n=== CATALOGUE DES BIENS DISPONIBLES ===\n");
            available.stream().limit(25).forEach(p -> {
                sb.append(String.format(
                        "[ID:%d] %s | %s%s | %.2f TND/mois | %d pièce(s) | %.0f m²\n",
                        p.getId(),
                        p.getTitle(),
                        p.getNeighborhood() != null ? p.getNeighborhood() + ", " : "",
                        p.getCity(),
                        p.getPrice() != null ? p.getPrice().doubleValue() : 0,
                        p.getRooms() != null ? p.getRooms() : 0,
                        p.getSurface() != null ? p.getSurface() : 0
                ));
            });

            return sb.toString();

        } catch (Exception e) {
            log.warn("Could not build market context", e);
            return "Données du marché temporairement indisponibles.";
        }
    }

    /** Build price answer from real DB aggregates */
    private String buildPriceAnswer() {
        try {
            List<Property> available = propertyRepository.findByStatus(PropertyStatus.LIBRE);
            if (available.isEmpty()) {
                return "Aucun bien n'est actuellement disponible sur notre plateforme. " +
                       "Revenez bientôt, de nouvelles annonces sont ajoutées régulièrement !";
            }

            Map<String, DoubleSummaryStatistics> statsByCity = available.stream()
                    .filter(p -> p.getPrice() != null)
                    .collect(Collectors.groupingBy(
                            Property::getCity,
                            Collectors.summarizingDouble(p -> p.getPrice().doubleValue())
                    ));

            StringBuilder sb = new StringBuilder();
            sb.append("💰 **Prix du marché sur Smart-Location** (données réelles) :\n\n");
            statsByCity.entrySet().stream()
                    .sorted(Map.Entry.comparingByKey())
                    .forEach(e -> {
                        DoubleSummaryStatistics s = e.getValue();
                        sb.append(String.format(
                                "📍 **%s** : %.2f – %.2f TND/mois (moy. %.2f TND) | %d bien(s) disponible(s)\n",
                                e.getKey(), s.getMin(), s.getMax(), s.getAverage(), (int) s.getCount()
                        ));
                    });

            sb.append("\nQuelle ville vous intéresse pour trouver un bien spécifique ?");
            return sb.toString();

        } catch (Exception e) {
            log.warn("Could not build price answer", e);
            return "Je n'ai pas pu récupérer les prix du marché. Veuillez réessayer.";
        }
    }

    /** Build availability answer, optionally filtered by city */
    private String buildAvailabilityAnswer(String cityFilter, String fullQuery) {
        try {
            List<Property> all = propertyRepository.findByStatus(PropertyStatus.LIBRE);

            List<Property> filtered = (cityFilter != null)
                    ? all.stream()
                         .filter(p -> p.getCity() != null &&
                                      p.getCity().toLowerCase().contains(cityFilter))
                         .collect(Collectors.toList())
                    : all;

            // Also filter by rooms if user mentioned a number
            Integer roomFilter = detectRoomCount(fullQuery);
            if (roomFilter != null) {
                filtered = filtered.stream()
                        .filter(p -> p.getRooms() != null && p.getRooms().equals(roomFilter))
                        .collect(Collectors.toList());
            }

            // Also filter by budget if user mentioned a number
            BigDecimal budgetFilter = detectBudget(fullQuery);
            if (budgetFilter != null) {
                filtered = filtered.stream()
                        .filter(p -> p.getPrice() != null && p.getPrice().compareTo(budgetFilter) <= 0)
                        .collect(Collectors.toList());
            }

            if (filtered.isEmpty()) {
                String where = cityFilter != null ? " à " + capitalize(cityFilter) : "";
                return "😔 Aucun bien disponible" + where + " ne correspond à vos critères pour le moment.\n\n" +
                       "💡 Conseil : essayez d'élargir votre budget ou de choisir une autre ville.\n" +
                       "Nous avons actuellement **" + all.size() + " bien(s)** disponible(s) sur la plateforme.";
            }

            StringBuilder sb = new StringBuilder();
            String where = cityFilter != null ? " à **" + capitalize(cityFilter) + "**" : "";
            sb.append("🏠 **Biens disponibles").append(where).append("** (").append(filtered.size()).append(" résultat(s)) :\n\n");

            filtered.stream().limit(5).forEach(p -> {
                sb.append(String.format(
                        "• **%s**\n  📍 %s%s | 💰 **%.2f TND/mois** | 🛏️ %d pièce(s) | 📐 %.0f m²\n\n",
                        p.getTitle(),
                        p.getNeighborhood() != null ? p.getNeighborhood() + ", " : "",
                        p.getCity(),
                        p.getPrice() != null ? p.getPrice().doubleValue() : 0,
                        p.getRooms() != null ? p.getRooms() : 0,
                        p.getSurface() != null ? p.getSurface() : 0
                ));
            });

            if (filtered.size() > 5) {
                sb.append("_...et ").append(filtered.size() - 5).append(" autre(s) bien(s). Précisez vos critères pour affiner._\n");
            }

            sb.append("\nSouhaitez-vous des informations sur l'un de ces biens ?");
            return sb.toString();

        } catch (Exception e) {
            log.warn("Could not build availability answer", e);
            return "Je n'ai pas pu récupérer la liste des biens. Veuillez réessayer.";
        }
    }

    /** Answer about specific equipment */
    private String buildEquipmentAnswer(String lower) {
        try {
            List<Property> available = propertyRepository.findByStatus(PropertyStatus.LIBRE);
            // Find properties that mention the equipment keyword in their description or equipments field
            String[] keywords = {"wifi", "parking", "climatisation", "piscine", "meublé", "terrasse", "balcon", "jardin"};
            for (String kw : keywords) {
                if (lower.contains(kw)) {
                    long count = available.stream()
                            .filter(p -> (p.getEquipments() != null && p.getEquipments().toLowerCase().contains(kw)) ||
                                        (p.getDescription() != null && p.getDescription().toLowerCase().contains(kw)))
                            .count();
                    if (count > 0) {
                        return String.format(
                                "Nous avons **%d bien(s)** équipé(s) avec **%s** sur notre plateforme.\n\n" +
                                "Voulez-vous que je vous les liste ? Précisez également votre ville et budget si vous le souhaitez.",
                                count, kw
                        );
                    }
                }
            }
            return "Nos biens proposent divers équipements (Wi-Fi, parking, climatisation, terrasse…). " +
                   "Précisez l'équipement et la ville qui vous intéressent et je vous ferai une liste personnalisée !";
        } catch (Exception e) {
            return "Nos biens proposent divers équipements. Précisez votre besoin et je vous aiderai !";
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // DETECTION HELPERS
    // ══════════════════════════════════════════════════════════════════════════

    private boolean matches(String text, String... keywords) {
        for (String kw : keywords) {
            if (text.contains(kw)) return true;
        }
        return false;
    }

    private static final List<String> CITIES = List.of(
            "tunis", "sousse", "sfax", "bizerte", "nabeul", "hammamet",
            "monastir", "mahdia", "kairouan", "gabès", "gafsa", "médenine",
            "medenine", "béja", "beja", "jendouba", "le kef", "siliana",
            "zaghouan", "ben arous", "manouba", "ariana", "la marsa",
            "la soukra", "ennasr", "lac"
    );

    private String detectCity(String lower) {
        return CITIES.stream().filter(lower::contains).findFirst().orElse(null);
    }

    private Integer detectRoomCount(String lower) {
        // F1=1, F2=2 ... or "1 pièce", "3 chambres"
        for (int i = 1; i <= 7; i++) {
            if (lower.contains("f" + i) || lower.contains(i + " pièce") || lower.contains(i + " chambre")) {
                return i;
            }
        }
        if (lower.contains("studio")) return 1;
        return null;
    }

    private BigDecimal detectBudget(String lower) {
        // Look for patterns like "50000", "50 000", "50k"
        try {
            java.util.regex.Matcher m = java.util.regex.Pattern
                    .compile("(\\d[\\d\\s]{2,6})(\\s*da|\\s*dinar|k)?")
                    .matcher(lower);
            if (m.find()) {
                String num = m.group(1).replaceAll("\\s", "");
                BigDecimal val = new BigDecimal(num);
                if (m.group(2) != null && m.group(2).trim().equalsIgnoreCase("k")) {
                    val = val.multiply(BigDecimal.valueOf(1000));
                }
                if (val.compareTo(BigDecimal.valueOf(5000)) > 0 &&
                    val.compareTo(BigDecimal.valueOf(500000)) < 0) {
                    return val;
                }
            }
        } catch (Exception ignored) {}
        return null;
    }

    private String capitalize(String s) {
        if (s == null || s.isEmpty()) return s;
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }
}
