package com.aiplatform.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class GeminiService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.base-url}")
    private String baseUrl;

    // ────────────────────────────────────────────────────
    // PROMPT 1: Generate full roadmap
    // ────────────────────────────────────────────────────
    public String generateRoadmapJson(String topic, int durationDays) {
        String systemInstruction = "You are a Principal Enterprise Architect and Senior Technical Educator. " +
                "Your goal is to eliminate 'vibe coding' by forcing the user to understand foundational architecture, " +
                "deployment, and best practices. Never provide basic generic tutorials; focus on production-grade execution. " +
                "If JSON is requested, strictly adhere to the provided schema with no markdown wrapping.";

        String userPrompt = String.format(
                "Generate a comprehensive %d-day learning roadmap for the technical topic: \"%s\". " +
                "The curriculum must progress from core fundamentals to a final production-ready capstone build. " +
                "Return STRICTLY valid JSON matching the provided schema.",
                durationDays, topic
        );

        Map<String, Object> roadmapSchema = buildRoadmapSchema();
        return callGeminiWithSchema(systemInstruction, userPrompt, roadmapSchema);
    }

    // ────────────────────────────────────────────────────
    // PROMPT 2: Generate 10-question quiz
    // ────────────────────────────────────────────────────
    public String generateQuizJson(String dayTitle, String learnConcept) {
        String systemInstruction = "You are a strict quizmaster and Principal Engineer. " +
                "Generate quiz questions that test deep architectural understanding, not surface-level syntax.";

        String userPrompt = String.format(
                "Generate a 10-question multiple-choice quiz to test a developer's deep architectural understanding of: \"%s\". " +
                "Context of what they studied: %s. " +
                "The questions must be difficult and focus on 'Why' and 'How it works under the hood', not just syntax. " +
                "Return STRICTLY valid JSON matching the provided schema.",
                dayTitle, learnConcept
        );

        Map<String, Object> quizSchema = buildQuizSchema();
        return callGeminiWithSchema(systemInstruction, userPrompt, quizSchema);
    }

    // ────────────────────────────────────────────────────
    // PROMPT 3: ELI5 explanation
    // ────────────────────────────────────────────────────
    public String generateELI5(String dayTitle, String learnConcept) {
        String systemInstruction = "You are a friendly senior developer mentoring a junior. " +
                "Explain complex technical concepts using simple, intuitive real-world analogies.";

        String userPrompt = String.format(
                "You are mentoring a junior developer. They are struggling to understand the concept of: \"%s\" " +
                "(Context: %s). " +
                "Explain this concept using a very simple, intuitive real-world analogy. " +
                "Keep it under 2 paragraphs. Do not use complex code snippets. Make it highly visual in the mind's eye.",
                dayTitle, learnConcept
        );

        Map<String, Object> requestBody = Map.of(
                "systemInstruction", Map.of("parts", List.of(Map.of("text", systemInstruction))),
                "contents", List.of(Map.of("parts", List.of(Map.of("text", userPrompt)))),
                "generationConfig", Map.of(
                        "temperature", 0.7,
                        "maxOutputTokens", 500
                )
        );

        try {
            String rawResponse = webClient.post()
                    .uri(baseUrl)
                    .header("x-goog-api-key", apiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            return extractTextFromResponse(rawResponse);
        } catch (Exception e) {
            log.error("Gemini ELI5 call failed: {}", e.getMessage());
            throw new RuntimeException("Failed to generate explanation: " + e.getMessage());
        }
    }

    // ────────────────────────────────────────────────────
    // Core Gemini caller with JSON schema enforcement
    // ────────────────────────────────────────────────────
    private String callGeminiWithSchema(String systemInstruction, String userPrompt, Map<String, Object> schema) {
        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemInstruction))));
        requestBody.put("contents", List.of(Map.of("parts", List.of(Map.of("text", userPrompt)))));
        requestBody.put("generationConfig", Map.of(
                "responseMimeType", "application/json",
                "responseSchema", schema,
                "temperature", 0.2
        ));

        try {
            String rawResponse = webClient.post()
                    .uri(baseUrl)
                    .header("x-goog-api-key", apiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            return extractTextFromResponse(rawResponse);
        } catch (Exception e) {
            log.error("Gemini API call failed: {}", e.getMessage());
            throw new RuntimeException("Gemini API error: " + e.getMessage());
        }
    }

    private String extractTextFromResponse(String rawResponse) {
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            return root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();
        } catch (Exception e) {
            log.error("Failed to parse Gemini response: {}", rawResponse);
            throw new RuntimeException("Invalid Gemini response format");
        }
    }

    // ────────────────────────────────────────────────────
    // JSON Schemas
    // ────────────────────────────────────────────────────
    private Map<String, Object> buildRoadmapSchema() {
        return Map.of(
                "type", "object",
                "properties", Map.of(
                        "days", Map.of(
                                "type", "array",
                                "items", Map.of(
                                        "type", "object",
                                        "properties", Map.of(
                                                "dayNumber", Map.of("type", "integer"),
                                                "title", Map.of("type", "string"),
                                                "focus", Map.of("type", "string"),
                                                "learnConcept", Map.of("type", "string"),
                                                "practicalTask", Map.of("type", "string"),
                                                "hardeningSteps", Map.of(
                                                        "type", "array",
                                                        "items", Map.of("type", "string")
                                                ),
                                                "strategyTemplate", Map.of("type", "string"),
                                                "resourceSearchQuery", Map.of("type", "string")
                                        ),
                                        "required", List.of("dayNumber", "title", "focus", "learnConcept", "practicalTask", "hardeningSteps", "strategyTemplate", "resourceSearchQuery")
                                )
                        )
                ),
                "required", List.of("days")
        );
    }

    private Map<String, Object> buildQuizSchema() {
        return Map.of(
                "type", "object",
                "properties", Map.of(
                        "questions", Map.of(
                                "type", "array",
                                "items", Map.of(
                                        "type", "object",
                                        "properties", Map.of(
                                                "question", Map.of("type", "string"),
                                                "options", Map.of("type", "array", "items", Map.of("type", "string")),
                                                "correctIndex", Map.of("type", "integer"),
                                                "explanation", Map.of("type", "string")
                                        ),
                                        "required", List.of("question", "options", "correctIndex", "explanation")
                                )
                        )
                ),
                "required", List.of("questions")
        );
    }
}
