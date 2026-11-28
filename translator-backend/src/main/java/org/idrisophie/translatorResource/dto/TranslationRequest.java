package org.idrisophie.translatorResource.dto;

import jakarta.validation.constraints.NotBlank;

public class TranslationRequest {

    @NotBlank(message = "Le texte a traduire ne peut pas etre vide")
    private String text;

    // Langue source optionnelle, par defaut "English"
    private String sourceLanguage = "English";

    // Langue cible optionnelle, par defaut "Moroccan Arabic Dialect (Darija)"
    private String targetLanguage = "Moroccan Arabic Dialect (Darija)";

    public TranslationRequest() {
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public String getSourceLanguage() {
        return sourceLanguage;
    }

    public void setSourceLanguage(String sourceLanguage) {
        this.sourceLanguage = sourceLanguage;
    }

    public String getTargetLanguage() {
        return targetLanguage;
    }

    public void setTargetLanguage(String targetLanguage) {
        this.targetLanguage = targetLanguage;
    }
}
