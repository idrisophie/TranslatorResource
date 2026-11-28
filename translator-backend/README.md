# Translator Backend (Spring Boot)

Service REST `TranslatorResource` qui traduit un texte (anglais) vers le Darija via l'API Google Gemini.

## Lancer le projet

1. Obtenez une cle API gratuite : https://aistudio.google.com/app/apikey
2. Exportez-la :
   ```bash
   export GEMINI_API_KEY=votre_cle
   ```
3. Lancez :
   ```bash
   mvn spring-boot:run
   ```
4. Testez (Basic Auth : translator / translator123) :
   ```bash
   curl -u translator:translator123 -X POST http://localhost:8080/api/translate \
     -H "Content-Type: application/json" \
     -d '{"text":"Good morning, how are you?"}'
   ```
