package com.aiplatform.service;

import com.aiplatform.dto.quiz.ELI5Response;
import com.aiplatform.dto.quiz.QuizSubmitRequest;
import com.aiplatform.dto.quiz.QuizSubmitResponse;
import com.aiplatform.dto.roadmap.DayPlanDto;
import com.aiplatform.entity.DayPlan;
import com.aiplatform.entity.QuizRecord;
import com.aiplatform.entity.Roadmap;
import com.aiplatform.repository.DayPlanRepository;
import com.aiplatform.repository.QuizRecordRepository;
import com.aiplatform.repository.RoadmapRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class QuizService {

    private static final int PASS_THRESHOLD = 7; // 7/10 to pass

    private final DayPlanRepository dayPlanRepository;
    private final QuizRecordRepository quizRecordRepository;
    private final RoadmapRepository roadmapRepository;
    private final GeminiService geminiService;
    private final RoadmapService roadmapService;
    private final ObjectMapper objectMapper;

    // ─────────────────────────────────────────────────────────────
    // Get or generate quiz for a day plan
    // ─────────────────────────────────────────────────────────────
    public DayPlanDto getOrGenerateQuiz(String userEmail, Long dayPlanId) {
        DayPlan dayPlan = getDayPlanWithOwnerCheck(dayPlanId, userEmail);

        // If quiz already exists (attempted or generated), return it
        if (dayPlan.getQuizRecord() != null) {
            log.info("Returning existing quiz for dayPlanId={}", dayPlanId);
            return roadmapService.toDayPlanDto(dayPlan);
        }

        // Generate a fresh quiz via Gemini
        log.info("Generating new quiz for dayPlanId={} title='{}'", dayPlanId, dayPlan.getTitle());
        String quizJson = geminiService.generateQuizJson(dayPlan.getTitle(), dayPlan.getLearnConcept());

        QuizRecord record = QuizRecord.builder()
                .generatedQuestionsJson(quizJson)
                .dayPlan(dayPlan)
                .build();

        quizRecordRepository.save(record);
        dayPlan.setQuizRecord(record);
        dayPlanRepository.save(dayPlan);

        return roadmapService.toDayPlanDto(dayPlan);
    }

    // ─────────────────────────────────────────────────────────────
    // Submit quiz answers and grade
    // ─────────────────────────────────────────────────────────────
    @Transactional
    public QuizSubmitResponse submitQuiz(String userEmail, Long dayPlanId, QuizSubmitRequest request) {
        DayPlan dayPlan = getDayPlanWithOwnerCheck(dayPlanId, userEmail);

        QuizRecord quizRecord = quizRecordRepository.findByDayPlanId(dayPlanId)
                .orElseThrow(() -> new RuntimeException("Quiz not found for this day plan. Generate it first."));

        // Grade the quiz
        int score = gradeQuiz(quizRecord.getGeneratedQuestionsJson(), request.getSelectedAnswers());
        int total = 10;
        boolean passed = score >= PASS_THRESHOLD;

        // Persist result
        quizRecord.setUserScore(score);
        quizRecord.setPassed(passed);
        quizRecord.setAttemptedAt(LocalDateTime.now());
        quizRecordRepository.save(quizRecord);

        // Update roadmap progress only if passed
        Roadmap roadmap = dayPlan.getRoadmap();
        boolean roadmapCompleted = false;

        if (passed) {
            dayPlan.setIsCompleted(true);
            dayPlanRepository.save(dayPlan);

            // Advance currentDay pointer
            int newCurrentDay = roadmap.getCurrentDay() + 1;
            roadmap.setCurrentDay(newCurrentDay);

            // Check if roadmap is fully complete
            if (newCurrentDay >= roadmap.getTotalDays()) {
                roadmap.setIsCompleted(true);
                roadmapCompleted = true;
                log.info("Roadmap id={} completed by user '{}'", roadmap.getId(), userEmail);
            }

            roadmapRepository.save(roadmap);
        }

        String message = passed
                ? String.format("Excellent! You scored %d/%d and passed. Moving to the next day!", score, total)
                : String.format("You scored %d/%d. You need %d to pass. Review the material and try again!", score, total, PASS_THRESHOLD);

        return QuizSubmitResponse.builder()
                .score(score)
                .totalQuestions(total)
                .passed(passed)
                .message(message)
                .currentDayProgress(roadmap.getCurrentDay())
                .roadmapCompleted(roadmapCompleted)
                .build();
    }

    // ─────────────────────────────────────────────────────────────
    // ELI5 explanation for a day plan
    // ─────────────────────────────────────────────────────────────
    public ELI5Response getELI5(String userEmail, Long dayPlanId) {
        DayPlan dayPlan = getDayPlanWithOwnerCheck(dayPlanId, userEmail);

        String explanation = geminiService.generateELI5(dayPlan.getTitle(), dayPlan.getLearnConcept());

        return ELI5Response.builder()
                .explanation(explanation)
                .dayTitle(dayPlan.getTitle())
                .build();
    }

    // ─────────────────────────────────────────────────────────────
    // Internal helpers
    // ─────────────────────────────────────────────────────────────
    private DayPlan getDayPlanWithOwnerCheck(Long dayPlanId, String userEmail) {
        DayPlan dayPlan = dayPlanRepository.findById(dayPlanId)
                .orElseThrow(() -> new RuntimeException("Day plan not found"));

        String ownerEmail = dayPlan.getRoadmap().getUser().getEmail();
        if (!ownerEmail.equals(userEmail)) {
            throw new RuntimeException("Access denied: day plan does not belong to this user");
        }

        return dayPlan;
    }

    private int gradeQuiz(String questionsJson, List<Integer> selectedAnswers) {
        try {
            JsonNode root = objectMapper.readTree(questionsJson);
            JsonNode questions = root.path("questions");

            int score = 0;
            int numQuestions = Math.min(questions.size(), selectedAnswers.size());

            for (int i = 0; i < numQuestions; i++) {
                int correctIndex = questions.get(i).path("correctIndex").asInt(-1);
                if (correctIndex == selectedAnswers.get(i)) {
                    score++;
                }
            }
            return score;
        } catch (Exception e) {
            log.error("Failed to grade quiz: {}", e.getMessage());
            throw new RuntimeException("Failed to grade quiz answers");
        }
    }
}
