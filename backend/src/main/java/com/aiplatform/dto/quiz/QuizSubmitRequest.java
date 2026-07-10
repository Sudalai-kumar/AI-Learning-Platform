package com.aiplatform.dto.quiz;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class QuizSubmitRequest {
    @NotNull(message = "Answers are required")
    private List<Integer> selectedAnswers; // indices (0-3) for each question
}
