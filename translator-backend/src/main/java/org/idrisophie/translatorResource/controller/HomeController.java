package org.idrisophie.translatorResource.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HomeController {

    @GetMapping("/")
    public Map<String, String> home() {
        return Map.of(
                "status", "API en ligne",
                "endpoint_post", "POST /api/translate",
                "endpoint_get", "GET /api/translate/quick?text=..."
        );
    }
}
