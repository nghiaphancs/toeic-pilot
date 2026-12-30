package com.toeicpilot.learning.messaging;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.toeicpilot.learning.api.dto.LearningDtos.CreateFlashcardRequest;
import com.toeicpilot.learning.service.LearningService;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AssessmentSubmittedConsumerTest {

    @Mock
    private LearningService learningService;

    private AssessmentSubmittedConsumer consumer;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        consumer = new AssessmentSubmittedConsumer(learningService, objectMapper);
    }

    @Test
    void createsSuggestedFlashcardsAndIgnoresDuplicateEvent() throws Exception {
        String eventId = UUID.randomUUID().toString();
        String userId = UUID.randomUUID().toString();
        String json = objectMapper.writeValueAsString(Map.of(
            "event_id", eventId,
            "event_type", "assessment.submitted",
            "payload", Map.of(
                "user_id", userId,
                "wrong_skill_tags", List.of("part5.word_form", "part2.indirect_answer")
            )
        ));

        consumer.onAssessmentSubmitted(json);
        consumer.onAssessmentSubmitted(json); // duplicate event_id must be ignored

        verify(learningService, times(2)).createFlashcard(any(CreateFlashcardRequest.class));
    }
}
