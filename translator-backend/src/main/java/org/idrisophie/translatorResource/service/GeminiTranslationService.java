package org.idrisophie.translatorResource.service;

import org.idrisophie.translatorResource.dto.TranslationRequest;
import org.idrisophie.translatorResource.dto.TranslationResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class GeminiTranslationService {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    public TranslationResponse translate(TranslationRequest request) {
        String prompt = buildPrompt(request);

        Map<String, Object> body = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        String url = geminiApiUrl + "?key=" + geminiApiKey;

        Map<?, ?> geminiResponse;
        try {
            geminiResponse = restTemplate.postForObject(url, entity, Map.class);
        } catch (RestClientException e) {
            // Gemini indisponible (503), quota depasse (429), mauvaise cle (400/403)...
            // On renvoie une erreur HTTP claire au client au lieu d'un 500 generique.
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Service Gemini indisponible : " + e.getMessage(), e);
        }

        String translated = extractText(geminiResponse);

        return new TranslationResponse(
                request.getText(),
                translated,
                request.getSourceLanguage(),
                request.getTargetLanguage()
        );
    }

    private String buildPrompt(TranslationRequest request) {
        return "Translate the following text from " + request.getSourceLanguage()
                + " to " + request.getTargetLanguage()
                + ". Reply ONLY with the translation, no explanations.\n\nText: "
                + request.getText();
    }

    @SuppressWarnings("unchecked")
    private String extractText(Map<?, ?> response) {
        if (response == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Reponse vide de Gemini");
        }
        try {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            return ((String) parts.get(0).get("text")).trim();
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Format de reponse Gemini inattendu", e);
        }
    }
}