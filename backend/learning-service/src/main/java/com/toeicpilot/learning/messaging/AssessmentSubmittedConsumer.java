package com.toeicpilot.learning.messaging;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.toeicpilot.learning.api.dto.LearningDtos.CreateFlashcardRequest;
import com.toeicpilot.learning.service.LearningService;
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
public class AssessmentSubmittedConsumer {

    private static final Logger log = LoggerFactory.getLogger(AssessmentSubmittedConsumer.class);

    private final LearningService learningService;
    private final ObjectMapper objectMapper;
    private final Set<String> processedEventIds = ConcurrentHashMap.newKeySet();

    public AssessmentSubmittedConsumer(LearningService learningService, ObjectMapper objectMapper) {
        this.learningService = learningService;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = "assessment.submitted", groupId = "toeic-learning-service")
    public void onAssessmentSubmitted(String rawMessage) {
        try {
            Map<String, Object> envelope = objectMapper.readValue(rawMessage, new TypeReference<>() {});
            String eventId = String.valueOf(envelope.getOrDefault("event_id", ""));
            if (!eventId.isBlank() && !processedEventIds.add(eventId)) {
                log.info("Skipping duplicate assessment.submitted event_id={}", eventId);
                return;
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> payload = (Map<String, Object>) envelope.get("payload");
            if (payload == null || payload.get("user_id") == null) return;

            UUID userId = UUID.fromString(payload.get("user_id").toString());
            @SuppressWarnings("unchecked")
            List<String> wrongTags = (List<String>) payload.getOrDefault("wrong_skill_tags", List.of());

            for (String tag : wrongTags) {
                learningService.createFlashcard(new CreateFlashcardRequest(
                    userId,
                    "Review skill: " + tag,
                    "Practice mistake from recent TOEIC assessment for tag " + tag,
                    null,
                    tag
                ));
            }
            log.info("Created {} SM-2 review flashcards for userId={} from event_id={}", wrongTags.size(), userId, eventId);
        } catch (Exception ex) {
            log.error("Failed to process assessment.submitted event", ex);
        }
    }
}

