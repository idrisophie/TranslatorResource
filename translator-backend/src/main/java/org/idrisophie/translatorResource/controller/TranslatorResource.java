package org.idrisophie.translatorResource.controller;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.idrisophie.translatorResource.dto.TranslationRequest;
import org.idrisophie.translatorResource.dto.TranslationResponse;
import org.idrisophie.translatorResource.service.GeminiTranslationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/translate")
@SecurityRequirement(name = "basicAuth")
@CrossOrigin(origins = "*") // a restreindre en production
public class TranslatorResource {

    private final GeminiTranslationService translationService;

    public TranslatorResource(GeminiTranslationService translationService) {
        this.translationService = translationService;
    }

    // Methode metier "translate()" exposee en POST /api/translate
    @PostMapping
    public ResponseEntity<TranslationResponse> translate(@Valid @RequestBody TranslationRequest request) {
        TranslationResponse response = translationService.translate(request);
        return ResponseEntity.ok(response);
    }

    // Variante GET pratique pour tester directement depuis l'URL du navigateur
    // Exemple : /api/translate/quick?text=Good morning
    @GetMapping("/quick")
    public ResponseEntity<TranslationResponse> translateQuick(
            @RequestParam String text,
            @RequestParam(defaultValue = "English") String source,
            @RequestParam(defaultValue = "Moroccan Arabic Dialect (Darija)") String target) {

        TranslationRequest request = new TranslationRequest();
        request.setText(text);
        request.setSourceLanguage(source);
        request.setTargetLanguage(target);

        TranslationResponse response = translationService.translate(request);
        return ResponseEntity.ok(response);
    }
}
