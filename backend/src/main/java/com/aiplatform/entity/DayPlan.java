package com.aiplatform.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "day_plans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DayPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer dayNumber;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String learnConcept;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String practicalTask;

    @Column(columnDefinition = "TEXT")
    private String resourceSearchQuery;

    @Column
    private String youtubeVideoId;

    @Column
    private String youtubeVideoTitle;

    @Column
    private String youtubeThumbnailUrl;

    @Column
    private String focus;

    @Column(columnDefinition = "TEXT")
    private String hardeningSteps;

    @Column(columnDefinition = "TEXT")
    private String strategyTemplate;

    @Column(nullable = false)
    @Builder.Default
    private Boolean isCompleted = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "roadmap_id", nullable = false)
    private Roadmap roadmap;

    @OneToOne(mappedBy = "dayPlan", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private QuizRecord quizRecord;
}
