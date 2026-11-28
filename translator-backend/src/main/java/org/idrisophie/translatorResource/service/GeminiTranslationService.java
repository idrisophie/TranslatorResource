package org.idrisophie.translatorResource.service;

import org.idrisophie.translatorResource.dto.TranslationRequest;
import org.idrisophie.translatorResource.dto.TranslationResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@Service
public class GeminiTranslationService {

    private final WebClient webClient;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    public GeminiTranslationService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public TranslationResponse translate(TranslationRequest request) {
        String prompt = buildPrompt(request);

        Map<String, Object> body = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                )
        );

        Map<?, ?> geminiResponse = webClient.post()
                .uri(geminiApiUrl + "?key=" + geminiApiKey)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Map.class)
                .block();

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
            return "";
        }
        try {
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            return ((String) parts.get(0).get("text")).trim();
        } catch (Exception e) {
            return "Erreur lors de l'extraction de la traduction : " + e.getMessage();
        }
    }
}
