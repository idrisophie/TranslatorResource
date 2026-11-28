# Translator Resources: LLM-powered Translation Service (English → Moroccan Darija)

A RESTful translation service that uses a Large Language Model (Google Gemini) to translate English text into Moroccan Arabic Dialect (Darija). The project is a Mini Project for the Software Quality Master's program (MQL), FSDM, Fès, supervised by Pr. El Habib Nfaoui.

## Project structure

```
TranslatorResources/
├── translator-backend/   # Spring Boot REST service (TranslatorResource, Gemini client, Basic Auth)
├── translator-react/     # React (Vite) web client
├── .gitignore
└── README.md
```

Planned clients (not yet implemented): Chrome extension (Manifest V3, side panel), PHP client, Python client, React Native mobile app.

## Architecture

```
Client (React / extension / PHP / Python / mobile)
        │  POST /api/translate  (Basic Auth, JSON)
        ▼
TranslatorResource  →  GeminiTranslationService  →  Google Gemini API
```

- **Backend**: Spring Boot 3, Spring Security (HTTP Basic), RestTemplate, Bean Validation.
- **Frontend**: React 18 with Vite.
- **LLM**: Google Gemini (free tier, via Google AI Studio).

## Prerequisites

- Java 17+ (tested with Java 21)
- Maven 3.8+
- Node.js 18+ and npm
- A Gemini API key from https://aistudio.google.com/app/apikey

## Configuration

Set your Gemini API key as an environment variable. Never commit it to the repository.

```bash
# Windows PowerShell
$env:GEMINI_API_KEY="your_api_key_here"

# Windows cmd
set GEMINI_API_KEY=your_api_key_here

# Linux / macOS
export GEMINI_API_KEY=your_api_key_here
```

Basic Auth credentials are defined in `translator-backend/src/main/resources/application.properties`:

```properties
app.security.username=${APP_USER:translator}
app.security.password=${APP_PASSWORD:translator123}
```

The Gemini model is set with `gemini.model` (for example `gemini-2.0-flash`).

## Running the backend

```bash
cd translator-backend
mvn clean spring-boot:run
```

The server starts on `http://localhost:8080`.

## Running the React client

```bash
cd translator-react
npm install
npm run dev
```

Open `http://localhost:5173`. The backend must be running.

## API endpoints

| Method | URL | Auth | Description |
|---|---|---|---|
| GET | `/` | No | Health check |
| POST | `/api/translate` | Basic | Translate text (JSON body) |
| GET | `/api/translate/quick?text=...` | Basic | Quick translation from a browser |

Request body for `POST /api/translate`:

```json
{
  "text": "Good morning, how are you?",
  "sourceLanguage": "English",
  "targetLanguage": "Moroccan Arabic Dialect (Darija)"
}
```

Response:

```json
{
  "originalText": "Good morning, how are you?",
  "translatedText": "...",
  "sourceLanguage": "English",
  "targetLanguage": "Moroccan Arabic Dialect (Darija)"
}
```

### Example with cURL

```bash
curl -X POST http://localhost:8080/api/translate \
  -u translator:translator123 \
  -H "Content-Type: application/json" \
  -d '{"text":"Good morning, how are you?"}'
```

### Error codes

| Code | Meaning |
|---|---|
| 400 | Invalid request (for example, empty `text`) |
| 401 | Missing or wrong Basic Auth credentials |
| 503 | Gemini is temporarily unavailable (high demand or quota reached) |

## Testing

Test cases for Postman:

1. Valid translation → 200
2. No authentication → 401
3. Wrong password → 401
4. Empty `text` → 400
5. Missing `text` field → 400
6. Default languages (only `text` provided) → 200
7. Long sentence → 200
8. `GET /api/translate/quick?text=...` → 200
9. Unknown route → 404
10. `GET /` → 200

## Known limitations

- Gemini free-tier models can return 503 during high demand. Retry later or switch model.
- CORS is open (`*`) for development. Restrict it before deployment.
- Credentials are hard-coded for demo purposes. Externalize them in production.

## Academic context

Mini Project 2: LLM-powered RESTful Web Service. Course: Generative AI, Master's in Software Quality (MQL), FSDM, Fès. Supervisor: Pr. El Habib Nfaoui.
