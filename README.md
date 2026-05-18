# 🏠 Smart-Location

> Plateforme immobilière intelligente de mise en relation propriétaires / locataires, propulsée par l'IA.

## 📦 Architecture

```
projet-hoc/
├── backend/      → API REST Spring Boot (Java 17+)
├── dashboard/    → Panel Admin React + Vite
├── mobile/       → Application Mobile React Native (Expo)
└── docs/         → Documentation
```

## 🚀 Démarrage Rapide

### 1. Backend (Spring Boot)

```bash
cd backend
# Configurer MySQL dans src/main/resources/application.properties
mvn clean install
mvn spring-boot:run
```
> Le serveur démarre sur `http://localhost:8080`

### 2. Dashboard Admin (React)

```bash
cd dashboard
npm install
npm run dev
```
> Le dashboard est accessible sur `http://localhost:5173`

### 3. Application Mobile (Expo)

```bash
cd mobile
npm install
npx expo start
```
> Scannez le QR code avec Expo Go sur votre téléphone.

## 🔧 Stack Technologique

| Composant | Technologie |
|-----------|-------------|
| Backend | Spring Boot 3.3, Spring Security 6, JPA/Hibernate |
| Base de données | MySQL 8 |
| Auth | JWT (JSON Web Tokens) + BCrypt |
| Dashboard | React 18, Vite, Recharts |
| Mobile | React Native (Expo), React Navigation |
| IA / Chatbot | Groq API (Llama 3.3) |

## 🔐 Variables d'Environnement

### Backend (`application.properties`)
- `spring.datasource.url` — URL de la base MySQL
- `spring.datasource.username` / `password`
- `jwt.secret` — Clé secrète JWT
- `groq.api.key` — Clé API Groq pour le chatbot

### Dashboard (`.env`)
- `VITE_API_URL` — URL du backend (default: `http://localhost:8080/api`)

### Mobile (`.env`)
- `API_URL` — URL du backend

## 📄 Licence

Projet privé — Tous droits réservés.
