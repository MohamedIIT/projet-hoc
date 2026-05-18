# Cahier des Charges — Plateforme Smart-Location

## 1. Présentation du Projet

### 1.1 Contexte
Le projet consiste à créer une application mobile (iOS/Android) et une interface web d'administration pour la location immobilière. L'objectif est de fluidifier la mise en relation entre propriétaires et locataires grâce à l'intelligence artificielle.

### 1.2 Objectifs
- Permettre aux locataires de trouver et louer des biens facilement.
- Offrir aux propriétaires un outil simple pour publier et gérer leurs annonces.
- Automatiser la modération et l'assistance via l'IA.

## 2. Analyse des Besoins (Fonctionnalités)

### 2.1 Profil Locataire (Client)
- **Authentification** : Inscription/Connexion (Email, Google, Facebook).
- **Recherche Intelligente** : Filtres avancés et barre de recherche par langage naturel (IA).
- **Consultation** : Fiche détaillée avec galerie photo, prix, et équipements.
- **Système de Matching** : Recommandations de biens basées sur les préférences de l'utilisateur (IA).
- **Réservation** : Demande de location en ligne et suivi du dossier.
- **Chatbot** : Assistant virtuel pour répondre aux questions sur les biens 24h/24.

### 2.2 Profil Propriétaire (Locuteur)
- **Dépôt d'annonce assisté** : Génération de descriptions automatiques par IA à partir de mots-clés.
- **Gestion des biens** : Tableau de bord pour voir les vues, les messages et modifier le statut (Libre/Loué).
- **Estimation de prix** : Suggestion du loyer idéal basée sur le quartier (IA).

### 2.3 Profil Administrateur (Dashboard Web)
- **Gestion des comptes** : Validation des profils propriétaires et locataires.
- **Modération automatique** : Détection de fraudes ou de photos non conformes via IA.
- **Statistiques** : Chiffre d'affaires (si commissions), nombre de locations, taux d'occupation.

## 3. Spécifications Techniques

### 3.1 Stack Technologique
- **Application Mobile** : React Native (Expo)
- **Dashboard Admin** : React + Vite
- **Backend** : Spring Boot 3.3
- **Base de données** : MySQL 8
- **Intelligence Artificielle** : Chatbot via Groq API (Llama 3.3)

### 3.2 Architecture
L'application suit une architecture REST pour permettre la communication entre le frontend mobile, le dashboard web et le backend Spring Boot.

## 4. Design et Ergonomie (UI/UX)
- **Charte graphique** : Design moderne, épuré, inspiré de standards comme Airbnb.
- **Accessibilité** : Mode sombre disponible, interface fluide sur mobile.
- **Palette de couleurs** : Dégradé bleu-violet (#4F46E5 → #7C3AED)

## 5. Contraintes et Sécurité
- **RGPD** : Protection des données personnelles des utilisateurs.
- **Sécurité** : Chiffrement des mots de passe (BCrypt) et sécurisation des échanges via JWT.
- **Performance** : Temps de chargement des images optimisé.
