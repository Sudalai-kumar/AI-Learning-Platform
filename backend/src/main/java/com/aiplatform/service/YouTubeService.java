package com.aiplatform.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriComponentsBuilder;

@Service
@RequiredArgsConstructor
@Slf4j
public class YouTubeService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${youtube.api-key}")
    private String apiKey;

    public record YouTubeResult(String videoId, String title, String thumbnailUrl) {}

    public YouTubeResult searchTopVideo(String query) {
        // If API key is placeholder, return fallback
        if (apiKey == null || apiKey.isBlank() || apiKey.equals("YOUR_YOUTUBE_API_KEY_HERE")) {
            log.warn("YouTube API key not configured. Skipping video lookup for: {}", query);
            return new YouTubeResult(null, null, null);
        }

        try {
            String url = UriComponentsBuilder
                    .fromHttpUrl("https://www.googleapis.com/youtube/v3/search")
                    .queryParam("part", "snippet")
                    .queryParam("q", query)
                    .queryParam("type", "video")
                    .queryParam("maxResults", 1)
                    .queryParam("key", apiKey)
                    .build()
                    .toUriString();

            String rawResponse = webClient.get()
                    .uri(url)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode root = objectMapper.readTree(rawResponse);
            JsonNode item = root.path("items").get(0);
            if (item == null) return new YouTubeResult(null, null, null);

            String videoId = item.path("id").path("videoId").asText(null);
            String title = item.path("snippet").path("title").asText(null);
            String thumbnail = item.path("snippet").path("thumbnails").path("high").path("url").asText(null);

            return new YouTubeResult(videoId, title, thumbnail);
        } catch (Exception e) {
            log.error("YouTube API call failed for query '{}': {}", query, e.getMessage());
            return new YouTubeResult(null, null, null);
        }
    }
}
