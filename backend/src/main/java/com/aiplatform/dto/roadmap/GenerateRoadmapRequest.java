package com.aiplatform.dto.roadmap;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GenerateRoadmapRequest {
    @NotBlank(message = "Topic is required")
    private String topic;

    @NotNull(message = "Duration is required")
    @Min(value = 3, message = "Minimum 3 days")
    @Max(value = 60, message = "Maximum 60 days")
    private Integer durationDays;
}
