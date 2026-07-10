package com.aiplatform.service;

import com.aiplatform.dto.roadmap.*;
import com.aiplatform.entity.DayPlan;
import com.aiplatform.entity.Roadmap;
import com.aiplatform.entity.User;
import com.aiplatform.repository.RoadmapRepository;
import com.aiplatform.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RoadmapService {

    private final RoadmapRepository roadmapRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;
    private final YouTubeService youTubeService;
    private final ObjectMapper objectMapper;

    // ─────────────────────────────────────────────────────────────
    // Generate a brand-new roadmap
    // ─────────────────────────────────────────────────────────────
    @Transactional
    public RoadmapDto generateRoadmap(String userEmail, GenerateRoadmapRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        log.info("Generating {}-day roadmap for topic '{}' for user '{}'",
                request.getDurationDays(), request.getTopic(), userEmail);

        // 1. Call Gemini to generate structured roadmap JSON
        String roadmapJson = geminiService.generateRoadmapJson(request.getTopic(), request.getDurationDays());

        // 2. Parse the JSON into day plan objects
        List<DayPlan> dayPlans = parseRoadmapJson(roadmapJson);

        // 3. Enrich with YouTube videos (non-blocking degradation if key absent)
        for (DayPlan dp : dayPlans) {
            if (dp.getResourceSearchQuery() != null && !dp.getResourceSearchQuery().isBlank()) {
                try {
                    YouTubeService.YouTubeResult yt = youTubeService.searchTopVideo(dp.getResourceSearchQuery());
                    dp.setYoutubeVideoId(yt.videoId());
                    dp.setYoutubeVideoTitle(yt.title());
                    dp.setYoutubeThumbnailUrl(yt.thumbnailUrl());
                } catch (Exception e) {
                    log.warn("YouTube enrichment failed for day {}: {}", dp.getDayNumber(), e.getMessage());
                }
            }
        }

        // 4. Build and save the Roadmap entity
        Roadmap roadmap = Roadmap.builder()
                .topic(request.getTopic())
                .totalDays(request.getDurationDays())
                .currentDay(0)
                .isCompleted(false)
                .user(user)
                .dayPlans(new ArrayList<>())
                .build();

        // Associate day plans with the roadmap
        for (DayPlan dp : dayPlans) {
            dp.setRoadmap(roadmap);
            roadmap.getDayPlans().add(dp);
        }

        Roadmap saved = roadmapRepository.save(roadmap);
        log.info("Roadmap saved with id={}", saved.getId());

        return toDto(saved);
    }

    // ─────────────────────────────────────────────────────────────
    // List all roadmaps for a user (summary, no day plans)
    // ─────────────────────────────────────────────────────────────
    public List<RoadmapDto> getUserRoadmaps(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return roadmapRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toDtoSummary)
                .collect(Collectors.toList());
    }

    // ─────────────────────────────────────────────────────────────
    // Get a single roadmap with full day plans
    // ─────────────────────────────────────────────────────────────
    public RoadmapDto getRoadmap(String userEmail, Long roadmapId) {
        Roadmap roadmap = roadmapRepository.findByIdWithDayPlans(roadmapId)
                .orElseThrow(() -> new RuntimeException("Roadmap not found"));

        validateOwnership(roadmap, userEmail);
        return toDto(roadmap);
    }

    // ─────────────────────────────────────────────────────────────
    // Delete a roadmap
    // ─────────────────────────────────────────────────────────────
    @Transactional
    public void deleteRoadmap(String userEmail, Long roadmapId) {
        Roadmap roadmap = roadmapRepository.findById(roadmapId)
                .orElseThrow(() -> new RuntimeException("Roadmap not found"));

        validateOwnership(roadmap, userEmail);
        roadmapRepository.delete(roadmap);
        log.info("Roadmap id={} deleted by user '{}'", roadmapId, userEmail);
    }

    // ─────────────────────────────────────────────────────────────
    // Internal: ownership validation
    // ─────────────────────────────────────────────────────────────
    private void validateOwnership(Roadmap roadmap, String userEmail) {
        if (!roadmap.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("Access denied: roadmap does not belong to this user");
        }
    }

    // ─────────────────────────────────────────────────────────────
    // Internal: parse Gemini roadmap JSON → List<DayPlan>
    // ─────────────────────────────────────────────────────────────
    private List<DayPlan> parseRoadmapJson(String json) {
        try {
            JsonNode root = objectMapper.readTree(json);
            JsonNode daysNode = root.path("days");

            List<DayPlan> plans = new ArrayList<>();
            for (JsonNode day : daysNode) {
                List<String> stepsList = new ArrayList<>();
                if (day.has("hardeningSteps") && day.path("hardeningSteps").isArray()) {
                    for (JsonNode step : day.path("hardeningSteps")) {
                        stepsList.add(step.asText());
                    }
                }
                String hardeningStepsJoined = String.join("\n", stepsList);

                DayPlan dp = DayPlan.builder()
                        .dayNumber(day.path("dayNumber").asInt())
                        .title(day.path("title").asText())
                        .focus(day.path("focus").asText(null))
                        .learnConcept(day.path("learnConcept").asText())
                        .practicalTask(day.path("practicalTask").asText())
                        .hardeningSteps(hardeningStepsJoined)
                        .strategyTemplate(day.path("strategyTemplate").asText(null))
                        .resourceSearchQuery(day.path("resourceSearchQuery").asText(null))
                        .isCompleted(false)
                        .build();
                plans.add(dp);
            }
            return plans;
        } catch (Exception e) {
            log.error("Failed to parse roadmap JSON: {}", e.getMessage());
            throw new RuntimeException("Failed to parse AI-generated roadmap: " + e.getMessage());
        }
    }

    // ─────────────────────────────────────────────────────────────
    // Internal: entity → DTO mappers
    // ─────────────────────────────────────────────────────────────
    public RoadmapDto toDto(Roadmap roadmap) {
        List<DayPlanDto> dayPlanDtos = roadmap.getDayPlans().stream()
                .map(this::toDayPlanDto)
                .collect(Collectors.toList());

        return RoadmapDto.builder()
                .id(roadmap.getId())
                .topic(roadmap.getTopic())
                .totalDays(roadmap.getTotalDays())
                .currentDay(roadmap.getCurrentDay())
                .isCompleted(roadmap.getIsCompleted())
                .createdAt(roadmap.getCreatedAt())
                .dayPlans(dayPlanDtos)
                .build();
    }

    private RoadmapDto toDtoSummary(Roadmap roadmap) {
        return RoadmapDto.builder()
                .id(roadmap.getId())
                .topic(roadmap.getTopic())
                .totalDays(roadmap.getTotalDays())
                .currentDay(roadmap.getCurrentDay())
                .isCompleted(roadmap.getIsCompleted())
                .createdAt(roadmap.getCreatedAt())
                .dayPlans(List.of())
                .build();
    }

    public DayPlanDto toDayPlanDto(DayPlan dp) {
        QuizSummaryDto quizDto = null;
        if (dp.getQuizRecord() != null) {
            quizDto = QuizSummaryDto.builder()
                    .id(dp.getQuizRecord().getId())
                    .userScore(dp.getQuizRecord().getUserScore())
                    .passed(dp.getQuizRecord().getPassed())
                    .generatedQuestionsJson(dp.getQuizRecord().getGeneratedQuestionsJson())
                    .build();
        }

        List<String> stepsList = new ArrayList<>();
        if (dp.getHardeningSteps() != null && !dp.getHardeningSteps().isEmpty()) {
            stepsList = List.of(dp.getHardeningSteps().split("\n"));
        }

        return DayPlanDto.builder()
                .id(dp.getId())
                .dayNumber(dp.getDayNumber())
                .title(dp.getTitle())
                .learnConcept(dp.getLearnConcept())
                .practicalTask(dp.getPracticalTask())
                .resourceSearchQuery(dp.getResourceSearchQuery())
                .youtubeVideoId(dp.getYoutubeVideoId())
                .youtubeVideoTitle(dp.getYoutubeVideoTitle())
                .youtubeThumbnailUrl(dp.getYoutubeThumbnailUrl())
                .focus(dp.getFocus())
                .hardeningSteps(stepsList)
                .strategyTemplate(dp.getStrategyTemplate())
                .isCompleted(dp.getIsCompleted())
                .quizRecord(quizDto)
                .build();
    }
}
