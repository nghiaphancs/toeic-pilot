package com.toeicpilot.assessment.messaging;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.CreateQuestionGroupRequest;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.CreateQuestionItem;
import com.toeicpilot.assessment.service.AssessmentService;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true")
public class QuizGenerationCompletedConsumer {

    private static final Logger log = LoggerFactory.getLogger(QuizGenerationCompletedConsumer.class);

    private final AssessmentService assessmentService;
    private final ObjectMapper objectMapper;
    private final Set<String> processedEventIds = ConcurrentHashMap.newKeySet();

    public QuizGenerationCompletedConsumer(AssessmentService assessmentService, ObjectMapper objectMapper) {
        this.assessmentService = assessmentService;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = "quiz.generation.completed", groupId = "toeic-assessment-service")
    public void onQuizGenerated(String rawMessage) {
        try {
            Map<String, Object> envelope = objectMapper.readValue(rawMessage, new TypeReference<>() {});
            String eventId = String.valueOf(envelope.getOrDefault("event_id", ""));
            if (!eventId.isBlank() && !processedEventIds.add(eventId)) {
                log.info("Skipping duplicate quiz.generation.completed event_id={}", eventId);
                return;
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> payload = (Map<String, Object>) envelope.get("payload");
            if (payload == null) return;

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> rawQuestions = (List<Map<String, Object>>) payload.get("questions");
            if (rawQuestions == null || rawQuestions.isEmpty()) return;

            short part = ((Number) payload.getOrDefault("toeic_part", 5)).shortValue();
            UUID userId = payload.get("user_id") != null ? UUID.fromString(payload.get("user_id").toString()) : null;

            List<CreateQuestionItem> items = new ArrayList<>();
            for (Map<String, Object> rq : rawQuestions) {
                @SuppressWarnings("unchecked")
                Map<String, String> options = (Map<String, String>) rq.get("options");
                @SuppressWarnings("unchecked")
                List<String> tags = (List<String>) rq.getOrDefault("tags", List.of());
                items.add(new CreateQuestionItem(
                    String.valueOf(rq.getOrDefault("question_text", "")),
                    options,
                    String.valueOf(rq.getOrDefault("correct_option", "A")),
                    String.valueOf(rq.getOrDefault("explanation", "")),
                    0.5,
                    tags
                ));
            }

            assessmentService.createQuestionGroup(new CreateQuestionGroupRequest(
                part,
                null,
                null,
                null,
                "AI_GENERATED",
                "DRAFT",
                userId,
                items
            ));
            log.info("Persisted {} AI-generated DRAFT questions from event_id={}", items.size(), eventId);
        } catch (Exception ex) {
            log.error("Failed to consume quiz.generation.completed message", ex);
        }
    }
}

