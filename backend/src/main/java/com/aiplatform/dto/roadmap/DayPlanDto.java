package com.aiplatform.dto.roadmap;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DayPlanDto {
    private Long id;
    private Integer dayNumber;
    private String title;
    private String learnConcept;
    private String practicalTask;
    private String resourceSearchQuery;
    private String youtubeVideoId;
    private String youtubeVideoTitle;
    private String youtubeThumbnailUrl;
    private String focus;
    private List<String> hardeningSteps;
    private String strategyTemplate;
    private Boolean isCompleted;
    private QuizSummaryDto quizRecord;
}
