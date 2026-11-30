package org.idrisophie.translatorResource.service;

import org.idrisophie.translatorResource.dto.TranslationRequest;
import org.idrisophie.translatorResource.dto.TranslationResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class GeminiTranslationService {

    private static final Logger log = LoggerFactory.getLogger(GeminiTranslationService.class);

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    public TranslationResponse translate(TranslationRequest request) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Clé API Gemini manquante (GEMINI_API_KEY)"
            );
        }

        String prompt = buildPrompt(request);

        Map<String, Object> body = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-goog-api-key", geminiApiKey.trim());

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        ResponseEntity<Map> responseEntity;
        try {
            responseEntity = restTemplate.exchange(
                    geminiApiUrl,
                    HttpMethod.POST,
                    entity,
                    Map.class
            );
        } catch (HttpStatusCodeException ex) {
            log.error(
                    "Erreur HTTP Gemini ({}): {}",
                    ex.getStatusCode(),
                    ex.getResponseBodyAsString()
            );
            throw new ResponseStatusException(
                    ex.getStatusCode(),
                    "Erreur Gemini (" + ex.getStatusCode() + ") : " + ex.getResponseBodyAsString(),
                    ex
            );
        } catch (RestClientException ex) {
            log.error("Erreur réseau lors de l'appel Gemini", ex);
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Service Gemini indisponible : " + ex.getMessage(),
                    ex
            );
        }

        String translated = extractText(responseEntity.getBody());

        return new TranslationResponse(
                request.getText(),
                translated,
                request.getSourceLanguage(),
                request.getTargetLanguage()
        );
    }

    private String buildPrompt(TranslationRequest request) {
        return "Translate the following text from "
                + request.getSourceLanguage()
                + " to "
                + request.getTargetLanguage()
                + ". Reply ONLY with the translation, no explanations.\n\nText: "
                + request.getText();
    }

    @SuppressWarnings("unchecked")
    private String extractText(Map<?, ?> response) {
        if (response == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Réponse vide de Gemini"
            );
        }

        try {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            if (candidates == null || candidates.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Aucun candidat retourné par Gemini"
                );
            }

            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            Object textObj = parts.get(0).get("text");

            if (textObj == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Texte absent dans la réponse Gemini"
                );
            }

            return textObj.toString().trim();
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Impossible d'extraire le texte de la réponse Gemini : {}", response, ex);
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Format de réponse Gemini inattendu",
                    ex
            );
        }
    }
}