```markdown
# Translator Resources — LLM-Powered Translation Service (English → Moroccan Darija)

[![Java](https://img.shields.io/badge/Java-21-007396?logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Chrome Extension](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![Docker](https://img.shields.io/badge/Docker-Multi--Stage%20%26%20Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![Google Gemini](https://img.shields.io/badge/LLM-Google%20Gemini-8E75B2?logo=googlegemini&logoColor=white)](https://ai.google.dev/)

A production-oriented RESTful translation platform powered by **Google Gemini** that translates English text into **Moroccan Arabic Dialect (Darija)**. Designed around a multi-client architecture (React web application and Chrome Manifest V3 Side Panel extension) and packaged with multi-stage Docker builds.

Developed as part of the **Generative AI** coursework in the **Master's in Software Quality (MQL)** program at the **Faculty of Sciences Dhar El Mahraz (FSDM), Fès**, under the supervision of **Pr. El Habib Nfaoui**.

---

## Table of Contents

1. [Overview & Key Features](#overview--key-features)
2. [System Architecture](#system-architecture)
3. [Repository Structure](#repository-structure)
4. [Technology Stack](#technology-stack)
5. [Prerequisites](#prerequisites)
6. [Configuration & Environment Variables](#configuration--environment-variables)
7. [Getting Started — Local Execution](#getting-started--local-execution)
8. [Chrome Extension Setup (Manifest V3)](#chrome-extension-setup-manifest-v3)
9. [Containerization & Docker Deployment](#containerization--docker-deployment)
10. [API Reference](#api-reference)
11. [Quality Assurance & Testing](#quality-assurance--testing)
12. [Security & Production Considerations](#security--production-considerations)
13. [Academic Context & Author](#academic-context--author)

---

## Overview & Key Features

- **Context-Aware Darija Translation:** Translates standard English sentences, idiomatic expressions, and long paragraphs into natural Moroccan Darija via Google Gemini.
- **Secured REST API:** Stateless Spring Boot backend protected with HTTP Basic Authentication and request payload validation (`jakarta.validation`).
- **Multi-Client Ecosystem:**
  - **Web Application (`translator-frontend`):** Responsive React + Vite client for interactive translation workflows.
  - **Browser Extension (`translator-extension`):** Chrome Manifest V3 extension with a persistent Side Panel for instant in-browser translation while browsing.
- **Container-Ready Delivery:** Multi-stage Dockerfiles (Maven/JDK → lightweight JRE runtime; Node/Vite → Nginx static server) with dedicated `.dockerignore` policies for lean, reproducible images.

---

## System Architecture

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                 │
│                                                                      │
│   ┌─────────────────────────┐      ┌─────────────────────────────┐   │
│   │  React Web Application  │      │   Chrome Extension (MV3)    │   │
│   │   (Vite / Nginx :80)    │      │   (Side Panel / Background) │   │
│   └────────────┬────────────┘      └──────────────┬──────────────┘   │
└────────────────┼──────────────────────────────────┼──────────────────┘
                 │  HTTPS / HTTP (JSON + Basic Auth)│
                 ▼                                  ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         BACKEND LAYER                                │
│                                                                      │
│   ┌──────────────────────────────────────────────────────────────┐   │
│   │              Spring Boot REST API (:8080)                    │   │
│   │  Security Filter Chain  ──►  TranslatorController            │   │
│   │                                      │                       │   │
│   │                                      ▼                       │   │
│   │                          GeminiTranslationService            │   │
│   └──────────────────────────────────────┼───────────────────────┘   │
└──────────────────────────────────────────┼───────────────────────────┘
                                           │  REST API (API Key)
                                           ▼
                         ┌──────────────────────────────────┐
                         │        Google Gemini API         │
                         │     (gemini-2.0-flash / Pro)     │
                         └──────────────────────────────────┘

```

---

## Repository Structure

```text
TranslatorResources/
├── translator-backend/                 # Spring Boot 3 REST API
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/org/idrisophie/translator/
│   │   │   │   ├── config/             # Security, CORS, RestTemplate beans
│   │   │   │   ├── controller/         # REST endpoints (/api/translate)
│   │   │   │   ├── dto/                # Request / Response DTOs & validation
│   │   │   │   ├── service/            # Gemini integration & prompt engineering
│   │   │   │   └── TranslatorApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/                       # Unit & integration tests
│   ├── Dockerfile                      # Multi-stage Maven build -> JRE runtime
│   ├── .dockerignore
│   └── pom.xml
│
├── translator-frontend/                # React + Vite web client
│   ├── src/                            # Components, API services, styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile                      # Multi-stage Node build -> Nginx runtime
│   └── .dockerignore
│
├── translator-extension/               # Chrome Extension (Manifest V3)
│   ├── manifest.json                   # MV3 permissions & sidePanel config
│   ├── sidepanel.html                  # Side panel UI
│   ├── sidepanel.js                    # API client & state handling
│   └── styles.css
│
├── docker-compose.yml                  # Full-stack container orchestration
├── .gitignore
└── README.md

```

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Java 21, Spring Boot 3, Spring Security (HTTP Basic), Spring Web (`RestTemplate`), Bean Validation, Maven |
| **Frontend** | React 18, Vite, JavaScript (ES2023+), CSS3, Nginx (production serving) |
| **Extension** | Chrome Extensions API (Manifest V3, `sidePanel`, `storage`), Fetch API |
| **AI / LLM** | Google Gemini API (`gemini-2.0-flash`) via Google AI Studio |
| **DevOps & Packaging** | Docker, Docker Compose, Multi-stage builds, Git |

---

## Prerequisites

### For Local Development

* **Java Development Kit (JDK):** 17 or higher (tested with **Java 21**)
* **Apache Maven:** 3.8+
* **Node.js & npm:** Node.js 18+ (tested with **Node 20 LTS**)
* **Google Chrome:** Latest version (for loading the Manifest V3 extension)
* **Google Gemini API Key:** Generate a key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### For Containerized Deployment

* **Docker Engine / Docker Desktop** (with WSL2 enabled on Windows)
* **Docker Compose v2** (`docker compose`)

---

## Configuration & Environment Variables

Sensitive credentials and API keys are externalized via environment variables and excluded from version control (`.gitignore`) and image build contexts (`.dockerignore`).

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | **Yes** | — | Google Gemini API key from Google AI Studio |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Target Gemini model identifier |
| `APP_USER` | No | `translator` | HTTP Basic Auth username |
| `APP_PASSWORD` | No | `translator123` | HTTP Basic Auth password |
| `VITE_API_URL` | No | `http://localhost:8080` | Backend base URL injected into the React build |

### Exporting Variables Locally

```bash
# Linux / macOS / Git Bash
export GEMINI_API_KEY="your_actual_gemini_api_key"
export APP_USER="translator"
export APP_PASSWORD="translator123"

```

```powershell
# Windows PowerShell
$env:GEMINI_API_KEY="your_actual_gemini_api_key"
$env:APP_USER="translator"
$env:APP_PASSWORD="translator123"

```

### Spring Boot Properties (`application.properties`)

```properties
server.port=8080
app.security.username=${APP_USER:translator}
app.security.password=${APP_PASSWORD:translator123}
gemini.api.key=${GEMINI_API_KEY}
gemini.model=${GEMINI_MODEL:gemini-2.0-flash}

```

---

## Getting Started — Local Execution

### 1. Clone the Repository

```bash
git clone [https://github.com/idrisophie/TranslatorResource.git](https://github.com/idrisophie/TranslatorResource.git)
cd TranslatorResource

```

### 2. Start the Backend Service

```bash
cd translator-backend
mvn clean spring-boot:run

```

The API becomes available at `http://localhost:8080`.

### 3. Start the React Web Client

Open a second terminal:

```bash
cd translator-frontend
npm install
npm run dev

```

Access the web interface at `http://localhost:5173`.

---

## Chrome Extension Setup (Manifest V3)

The Chrome extension provides a **Side Panel** experience so users can translate selected or typed English text into Darija without leaving their active browser tab.

1. Open Google Chrome and navigate to `chrome://extensions`.
2. Toggle **Developer mode** on (top-right corner).
3. Click **Load unpacked** and select the `translator-extension/` directory.
4. Pin **Translator Resources** to your Chrome toolbar and click its icon to open the **Side Panel**.
5. Ensure the backend service is running on `http://localhost:8080` (or update the endpoint URL in the extension settings).

---

## Containerization & Docker Deployment

Both `translator-backend` and `translator-frontend` include dedicated `.dockerignore` files (`target/`, `node_modules/`, `dist/`, `.git/`, `.env*`) to minimize build context transfer and keep images lightweight.

### Run the Full Stack with Docker Compose

From the repository root (with `GEMINI_API_KEY` set in your shell or `.env` file):

```bash
docker compose up --build -d

```

### Service Endpoints in Docker

| Service | Container Port | Host URL | Description |
| --- | --- | --- | --- |
| `translator-backend` | `8080` | `http://localhost:8080` | Spring Boot REST API |
| `translator-frontend` | `80` | `http://localhost:5173` (or `:80`) | React SPA served by Nginx |

### Useful Docker Operations

```bash
# Check container status
docker compose ps

# Follow real-time logs
docker compose logs -f

# Rebuild a single service after code changes
docker compose up --build -d translator-frontend

# Stop and remove containers
docker compose down

```

---

## API Reference

All translation endpoints require **HTTP Basic Authentication**.

### Endpoints Summary

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | None | Service health & availability check |
| `POST` | `/api/translate` | Basic | Translate text payload (JSON body) |
| `GET` | `/api/translate/quick?text=...` | Basic | Quick query-parameter translation |

### `POST /api/translate`

**Request Headers:**

```http
Content-Type: application/json
Authorization: Basic dHJhbnNsYXRvcjp0cmFuc2xhdG9yMTIz

```

**Request Body:**

```json
{
  "text": "Good morning, how are you doing today?",
  "sourceLanguage": "English",
  "targetLanguage": "Moroccan Arabic Dialect (Darija)"
}

```

> *Note: `sourceLanguage` and `targetLanguage` are optional and default to `English` and `Moroccan Arabic Dialect (Darija)`.*

**Success Response (`200 OK`):**

```json
{
  "originalText": "Good morning, how are you doing today?",
  "translatedText": "صباح الخير، كيف داير اليوم؟",
  "sourceLanguage": "English",
  "targetLanguage": "Moroccan Arabic Dialect (Darija)"
}

```

**cURL Example:**

```bash
curl -X POST http://localhost:8080/api/translate \
  -u translator:translator123 \
  -H "Content-Type: application/json" \
  -d '{"text": "Good morning, how are you doing today?"}'

```

### HTTP Status Codes

| Status Code | Meaning | Typical Cause |
| --- | --- | --- |
| `200` | OK | Translation completed successfully |
| `400` | Bad Request | Empty or missing `text` field, malformed JSON |
| `401` | Unauthorized | Missing or invalid Basic Auth credentials |
| `404` | Not Found | Invalid endpoint path |
| `503` | Service Unavailable | Upstream Gemini quota limit or temporary high demand |

---

## Quality Assurance & Testing

In alignment with software quality best practices, verify the system across API, UI, extension, and container layers:

| # | Test Scenario | Input / Action | Expected Result |
| --- | --- | --- | --- |
| 1 | Health check | `GET /` without auth | `200 OK` |
| 2 | Valid translation | `POST /api/translate` with valid credentials & `text` | `200 OK` + Darija output |
| 3 | Default language fallback | `POST /api/translate` with only `{"text": "..."}` | `200 OK` (EN → Darija) |
| 4 | Quick GET translation | `GET /api/translate/quick?text=Hello` | `200 OK` + Darija output |
| 5 | Unauthenticated access | `POST /api/translate` without `Authorization` header | `401 Unauthorized` |
| 6 | Invalid credentials | `POST /api/translate` with wrong password | `401 Unauthorized` |
| 7 | Validation: empty text | `POST /api/translate` with `{"text": ""}` | `400 Bad Request` |
| 8 | Validation: missing field | `POST /api/translate` with `{}` | `400 Bad Request` |
| 9 | Long paragraph input | Multi-sentence English text | `200 OK` coherent translation |
| 10 | Unknown endpoint | `GET /api/unknown` | `404 Not Found` |
| 11 | Multi-client E2E | Translate via React UI & Chrome Side Panel | Identical valid responses |
| 12 | Containerized boot | `docker compose up --build -d` | Healthy backend & frontend containers |

---

## Security & Production Considerations

* **Secret Management:** Never commit `.env` files or API keys. Use secret managers or runtime environment injection in production environments.
* **CORS Policy:** Restrict allowed origins in Spring Security / `@CrossOrigin` to explicit frontend domains and the extension ID (`chrome-extension://<EXTENSION_ID>`) instead of wildcard (`*`).
* **Authentication Hardening:** Enforce HTTPS/TLS in production so Basic Auth headers are encrypted in transit, or migrate to short-lived JWT/OAuth2 tokens for browser clients.
* **Resilience:** Google Gemini free-tier endpoints may return `503 Service Unavailable` under peak load; implement exponential backoff retries or model fallback if deploying for concurrent users.

---

## Academic Context & Author

* **Course:** Generative AI
* **Program:** Master's in Software Quality (**MQL** — *Master Qualité du Logiciel*)
* **Institution:** Faculty of Sciences Dhar El Mahraz (**FSDM**), Sidi Mohamed Ben Abdellah University, Fès, Morocco
* **Supervisor:** Pr. El Habib Nfaoui
* **Developer:** Mohammed El Idrissi El Amraoui

```

```