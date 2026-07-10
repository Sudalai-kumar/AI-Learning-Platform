package com.aiplatform.dto.quiz;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizSubmitResponse {
    private Integer score;
    private Integer totalQuestions;
    private Boolean passed;
    private String message;
    private Integer currentDayProgress;
    private Boolean roadmapCompleted;
}
