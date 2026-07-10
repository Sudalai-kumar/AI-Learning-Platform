package com.aiplatform.controller;

import com.aiplatform.dto.roadmap.GenerateRoadmapRequest;
import com.aiplatform.dto.roadmap.RoadmapDto;
import com.aiplatform.service.RoadmapService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/roadmaps")
@RequiredArgsConstructor
@Slf4j
public class RoadmapController {

    private final RoadmapService roadmapService;

    /**
     * POST /api/roadmaps/generate
     * Generate a new AI-powered roadmap for the authenticated user.
     */
    @PostMapping("/generate")
    public ResponseEntity<RoadmapDto> generateRoadmap(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody GenerateRoadmapRequest request) {
        log.info("Generate roadmap request from user '{}' for topic '{}'",
                userDetails.getUsername(), request.getTopic());
        RoadmapDto roadmap = roadmapService.generateRoadmap(userDetails.getUsername(), request);
        return ResponseEntity.ok(roadmap);
    }

    /**
     * GET /api/roadmaps
     * List all roadmaps for the authenticated user (summary only, no day plans).
     */
    @GetMapping
    public ResponseEntity<List<RoadmapDto>> getUserRoadmaps(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<RoadmapDto> roadmaps = roadmapService.getUserRoadmaps(userDetails.getUsername());
        return ResponseEntity.ok(roadmaps);
    }

    /**
     * GET /api/roadmaps/{id}
     * Get a full roadmap with all day plans and quiz records.
     */
    @GetMapping("/{id}")
    public ResponseEntity<RoadmapDto> getRoadmap(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        RoadmapDto roadmap = roadmapService.getRoadmap(userDetails.getUsername(), id);
        return ResponseEntity.ok(roadmap);
    }

    /**
     * DELETE /api/roadmaps/{id}
     * Delete a roadmap owned by the authenticated user.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteRoadmap(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        roadmapService.deleteRoadmap(userDetails.getUsername(), id);
        return ResponseEntity.ok(Map.of("message", "Roadmap deleted successfully"));
    }
}
