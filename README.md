# Darija Translator : service REST de traduction EN → Darija par LLM

Service REST qui traduit un texte anglais en Darija marocain à l'aide d'un LLM (Google Gemini en ligne, ou Ollama en local). Le projet est un Mini Projet du Master Qualité de Logiciel (MQL), FSDM, Fès, encadré par Pr. El Habib Nfaoui.

Le backend est une API Spring Boot protégée par HTTP Basic. Il est consommé par une extension Chrome, une application web React, des clients PHP et Python, et une application mobile React Native (Expo).

## Fonctionnalités

- Traduction EN → Darija via `POST /api/translate`
- Authentification HTTP Basic (identifiants hors du code)
- Choix du LLM par configuration : `gemini` (en ligne) ou `ollama` (local)
- Documentation interactive avec Swagger UI
- Extension Chrome (Manifest V3) : traduction de la sélection, dictée vocale, lecture à voix haute
- Clients PHP, Python (avec tests), React Native (avec tests)
- Déploiement du backend et d'Ollama avec Docker Compose

## Architecture

```mermaid
flowchart LR
  subgraph Clients
    EXT[Extension Chrome<br/>Manifest V3]
    MOB[App mobile<br/>Expo / React Native]
    WEB[Web React<br/>Vite]
    PHP[Client PHP<br/>index.php]
    PY[Client Python<br/>CLI]
  end

  subgraph Serveur["Serveur Spring Boot (port 8080)"]
    SEC[Spring Security<br/>Basic Auth]
    RES[TranslatorResource<br/>POST /api/translate<br/>GET /api/translate/quick]
    PROV{{TranslationProvider<br/>llm.provider}}
    GEM[GeminiTranslationService]
    OLL[OllamaTranslationService]
    DOC[Swagger UI<br/>springdoc]
  end

  subgraph Externe["LLM"]
    GAPI[(API Gemini<br/>Google Cloud)]
    OLLAMA[(Ollama<br/>modèle local)]
  end

  EXT --> SEC
  MOB --> SEC
  WEB --> SEC
  PHP --> SEC
  PY --> SEC
  SEC --> RES
  RES --> PROV
  PROV -->|gemini| GEM
  PROV -->|ollama| OLL
  GEM -->|HTTPS + X-goog-api-key| GAPI
  OLL -->|HTTP| OLLAMA
```

## Diagramme de classes (backend)

```mermaid
classDiagram
  direction LR

  class TranslatorResource {
    -TranslationProvider translationService
    +translate(request) ResponseEntity
    +translateQuick(text, source, target) ResponseEntity
  }

  class TranslationProvider {
    <<interface>>
    +translate(request) TranslationResponse
  }

  class GeminiTranslationService {
    -RestTemplate restTemplate
    -String geminiApiUrl
    -String geminiApiKey
    +translate(request) TranslationResponse
    -buildPrompt(request) String
    -extractText(response) String
  }

  class OllamaTranslationService {
    -RestTemplate restTemplate
    -String ollamaUrl
    -String model
    +translate(request) TranslationResponse
  }

  class TranslationRequest {
    -String text
    -String sourceLanguage
    -String targetLanguage
  }

  class TranslationResponse {
    -String originalText
    -String translatedText
    -String sourceLanguage
    -String targetLanguage
  }

  class SecurityConfig {
    +filterChain(http) SecurityFilterChain
    +userDetailsService(encoder) UserDetailsService
  }

  TranslatorResource --> TranslationProvider
  TranslationProvider <|.. GeminiTranslationService
  TranslationProvider <|.. OllamaTranslationService
  TranslatorResource ..> TranslationRequest
  TranslatorResource ..> TranslationResponse
  TranslationProvider ..> TranslationResponse
  SecurityConfig ..> TranslatorResource
```

## Structure du dépôt

```
TranslatorResources/
├── translator-backend/        Spring Boot : API REST, Basic Auth, Gemini / Ollama
├── translator-react/          Client web React (Vite)
├── chrome-extension/          Extension Chrome Manifest V3 (à adapter à votre dossier)
├── clients/
│   ├── php/                   Client PHP (cURL / flux natifs)
│   ├── python/                Client Python (CLI + tests pytest)
│   └── mobile/                Application React Native (Expo + tests Jest)
├── docker-compose.yml         Backend + Ollama
├── .gitignore
└── README.md
```

## Prérequis

- Java 17 ou plus (testé avec Java 21 et 25)
- Maven 3.8+
- Node.js 18+ et npm
- PHP 8.0+
- Python 3.10+
- Docker Desktop (facultatif, pour le déploiement en conteneur)
- Ollama (facultatif, pour le LLM local)
- Une clé Gemini gratuite : https://aistudio.google.com/app/apikey

## Configuration

Les secrets ne sont jamais écrits dans le code. Ils viennent de variables d'environnement.

| Variable | Rôle | Défaut |
|---|---|---|
| `LLM_PROVIDER` | `gemini` ou `ollama` | `gemini` |
| `GEMINI_API_KEY` | Clé API Gemini (requise si `gemini`) | aucun |
| `OLLAMA_URL` | Adresse d'Ollama | `http://localhost:11434` |
| `OLLAMA_MODEL` | Modèle Ollama | `qwen2.5:3b` |
| `APP_USER` | Utilisateur Basic Auth | `translator` |
| `APP_PASSWORD` | Mot de passe Basic Auth | `translator123` (à changer) |

Le modèle Gemini se règle avec `gemini.model` dans `translator-backend/src/main/resources/application.properties`.

**Windows (PowerShell)** :
```powershell
$env:GEMINI_API_KEY="votre_cle"
$env:APP_PASSWORD="un-mot-de-passe-fort"
```

**Linux / macOS** :
```bash
export GEMINI_API_KEY="votre_cle"
export APP_PASSWORD="un-mot-de-passe-fort"
```

## Lancer le backend

### Option 1 : Maven (développement)

```bash
cd translator-backend
mvn clean spring-boot:run
```

Le serveur écoute sur `http://localhost:8080`.

### Option 2 : Ollama en local, sans clé Gemini

```bash
ollama pull qwen2.5:3b
cd translator-backend
$env:LLM_PROVIDER="ollama"      # PowerShell ; sous bash : export LLM_PROVIDER=ollama
mvn clean spring-boot:run
```

### Option 3 : Docker Compose (backend + Ollama)

```bash
docker compose up -d --build
docker compose exec ollama ollama pull qwen2.5:3b
```

Vérifiez l'état avec `docker compose ps`, et consultez les journaux avec `docker compose logs -f backend`.

## Documentation de l'API

- Swagger UI : http://localhost:8080/swagger-ui.html (bouton **Authorize**, identifiants `translator` / votre mot de passe)
- OpenAPI brut : http://localhost:8080/v3/api-docs

| Méthode | Route | Auth | Description |
|---|---|---|---|
| GET | `/` | Non | Vérifie que le serveur tourne |
| POST | `/api/translate` | Basic | Traduit un texte (JSON) |
| GET | `/api/translate/quick?text=...` | Basic | Traduction rapide depuis un navigateur |

Corps de la requête `POST /api/translate` :

```json
{
  "text": "Good morning, how are you?",
  "sourceLanguage": "English",
  "targetLanguage": "Moroccan Arabic Dialect (Darija)"
}
```

Réponse (200) :

```json
{
  "originalText": "Good morning, how are you?",
  "translatedText": "...",
  "sourceLanguage": "English",
  "targetLanguage": "Moroccan Arabic Dialect (Darija)"
}
```

Codes d'erreur :

| Code | Signification |
|---|---|
| 400 | Requête invalide (texte vide ou absent, JSON mal formé) |
| 401 | Identifiants absents ou incorrects |
| 500 | Clé Gemini manquante (provider `gemini`) |
| 502 | Réponse inattendue du LLM |
| 503 | LLM indisponible (surcharge ou quota) |

Exemple avec cURL :

```bash
curl -X POST http://localhost:8080/api/translate \
  -u translator:translator123 \
  -H "Content-Type: application/json" \
  -d '{"text":"Good morning, how are you?"}'
```

## Clients

### Extension Chrome

1. Ouvrez `chrome://extensions`, activez le **Mode développeur**.
2. Cliquez sur **Charger l'extension non empaquetée** et choisissez le dossier de l'extension.
3. Sélectionnez un texte en anglais puis faites un clic droit : « Traduire en Darija ». Le panneau latéral s'ouvre.
4. Renseignez l'utilisateur et le mot de passe dans **Configuration API et Basic Auth**. Ils sont enregistrés dans le profil Chrome.

Une fois le panneau ouvert, chaque sélection à la souris est traduite automatiquement. Le bouton **Écouter** lit la traduction.

### Client web React

```bash
cd translator-react
npm install
npm run dev
```

Ouvrez http://localhost:5173. Le backend doit tourner sur le port 8080.

### Client PHP

Prérequis : PHP 8.0+. Le client utilise les flux PHP natifs, l'extension cURL est facultative.

```powershell
cd clients\php
Copy-Item config.example.php config.php
$env:TRANSLATOR_PASSWORD="translator123"
php -S localhost:8000
```

Ouvrez http://localhost:8000/index.php.

`config.php` est ignoré par Git. Il peut lire les variables `TRANSLATOR_URL`, `TRANSLATOR_USERNAME` et `TRANSLATOR_PASSWORD`.

### Client Python

```powershell
cd clients\python
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements-dev.txt
$env:TRANSLATOR_PASSWORD="translator123"
pytest
python client.py "Good morning, how are you?" --speak
```

Options de la CLI :

- `--listen` : dictée au micro (nécessite PyAudio)
- `--speak` : lecture de la traduction à voix haute (gTTS)
- `--source` et `--target` : langues
- `--url` : adresse du backend

Les tests (`pytest`) couvrent 7 cas : succès, en-tête Basic Auth, 401, 503, erreur réseau, texte vide et mot de passe manquant.

### Application mobile (React Native, Expo)

```powershell
cd clients\mobile
copy .env.example .env
npm install
npx expo install --fix
npm test
npx expo start
```

Dans `.env`, remplacez `192.168.1.10` par l'adresse IPv4 de votre PC (`ipconfig`). Le téléphone et le PC doivent être sur le même Wi-Fi, et le pare-feu doit autoriser le port 8080. Scannez le QR code avec **Expo Go**.

Le mot de passe est saisi dans l'application. Il n'est ni écrit dans le code ni dans `.env`.

Les tests (`npm test`) couvrent 4 cas : succès avec Basic Auth, 401, texte vide, backend injoignable.

## Tests

| Partie | Commande | Nombre de cas |
|---|---|---|
| Client Python | `pytest` (dans `clients/python`) | 7 |
| Application mobile | `npm test` (dans `clients/mobile`) | 4 |
| Backend | Collection Postman (cas 200, 400, 401, 404) et Swagger UI | manuel |

## Sécurité

- La clé Gemini et le mot de passe sont lus depuis les variables d'environnement.
- Basic Auth protège `/api/translate/**`. Swagger UI et `/` restent publics.
- `chrome.storage.local` conserve les identifiants de l'extension dans le profil du navigateur. Ce n'est pas un coffre-fort.
- Le mot de passe Basic Auth est partagé par tous les clients. Pour une vraie mise en production, utilisez des jetons ou un fournisseur d'identité.

## Limites connues

- Les modèles Gemini gratuits renvoient parfois 503 en période de forte demande. Réessayez plus tard ou passez à `ollama`.
- CORS est ouvert à toutes les origines (`*`) pour le développement. Restreignez-le avant un déploiement réel.
- Le mot de passe par défaut `translator123` doit être changé pour toute utilisation réelle.
- Pas de cache des traductions pour l'instant.

## Contexte académique

Mini Projet 2 : service web RESTful propulsé par un LLM.
Master Qualité de Logiciel (MQL), FSDM, Fès.
Encadrant : Pr. El Habib Nfaoui.