package com.aiplatform.controller;

import com.aiplatform.dto.quiz.ELI5Response;
import com.aiplatform.dto.quiz.QuizSubmitRequest;
import com.aiplatform.dto.quiz.QuizSubmitResponse;
import com.aiplatform.dto.roadmap.DayPlanDto;
import com.aiplatform.service.QuizService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/quiz")
@RequiredArgsConstructor
@Slf4j
public class QuizController {

    private final QuizService quizService;

    /**
     * GET /api/quiz/day/{dayPlanId}
     * Get or generate a quiz for a specific day plan.
     * If quiz already exists, returns existing; otherwise calls Gemini to generate.
     */
    @GetMapping("/day/{dayPlanId}")
    public ResponseEntity<DayPlanDto> getOrGenerateQuiz(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long dayPlanId) {
        log.info("Quiz requested for dayPlanId={} by user '{}'", dayPlanId, userDetails.getUsername());
        DayPlanDto result = quizService.getOrGenerateQuiz(userDetails.getUsername(), dayPlanId);
        return ResponseEntity.ok(result);
    }

    /**
     * POST /api/quiz/day/{dayPlanId}/submit
     * Submit quiz answers for grading.
     * On pass: marks day as complete and advances roadmap progress.
     */
    @PostMapping("/day/{dayPlanId}/submit")
    public ResponseEntity<QuizSubmitResponse> submitQuiz(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long dayPlanId,
            @Valid @RequestBody QuizSubmitRequest request) {
        log.info("Quiz submission for dayPlanId={} by user '{}'", dayPlanId, userDetails.getUsername());
        QuizSubmitResponse response = quizService.submitQuiz(userDetails.getUsername(), dayPlanId, request);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/quiz/day/{dayPlanId}/eli5
     * Get a simplified "Explain Like I'm 5" explanation for the day's concept.
     */
    @GetMapping("/day/{dayPlanId}/eli5")
    public ResponseEntity<ELI5Response> getELI5(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long dayPlanId) {
        log.info("ELI5 requested for dayPlanId={} by user '{}'", dayPlanId, userDetails.getUsername());
        ELI5Response response = quizService.getELI5(userDetails.getUsername(), dayPlanId);
        return ResponseEntity.ok(response);
    }
}
