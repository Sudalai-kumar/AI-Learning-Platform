package com.aiplatform.dto.roadmap;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoadmapDto {
    private Long id;
    private String topic;
    private Integer totalDays;
    private Integer currentDay;
    private Boolean isCompleted;
    private LocalDateTime createdAt;
    private List<DayPlanDto> dayPlans;
}
