package com.toeicpilot.assessment.messaging;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.toeicpilot.assessment.domain.OutboxEvent;
import com.toeicpilot.assessment.repository.OutboxEventRepository;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.kafka.core.KafkaTemplate;

@ExtendWith(MockitoExtension.class)
class OutboxRelaySchedulerTest {

    @Mock private OutboxEventRepository outboxRepository;
    @Mock private KafkaTemplate<String, String> kafkaTemplate;

    private OutboxRelayScheduler scheduler;

    @BeforeEach
    void setUp() {
        scheduler = new OutboxRelayScheduler(outboxRepository, kafkaTemplate, new ObjectMapper());
    }

    @Test
    void marksOutboxEventSentOnKafkaSuccess() {
        OutboxEvent event = new OutboxEvent();
        event.setId(UUID.randomUUID());
        event.setAggregateId("agg-1");
        event.setTopic("assessment.submitted");
        event.setPayload(Map.of("event_id", event.getId().toString()));
        event.setStatus("PENDING");

        when(kafkaTemplate.send(anyString(), anyString(), anyString()))
            .thenReturn(CompletableFuture.completedFuture(null));

        scheduler.processEvent(event);

        assertEquals("SENT", event.getStatus());
        assertNotNull(event.getSentAt());
        verify(outboxRepository).save(event);
    }

    @Test
    void marksFailedAndPublishesDlqAfterMaxRetries() {
        OutboxEvent event = new OutboxEvent();
        event.setId(UUID.randomUUID());
        event.setAggregateId("agg-2");
        event.setTopic("quiz.generation.requested");
        event.setPayload(Map.of("event_id", event.getId().toString()));
        event.setStatus("PENDING");
        event.setRetryCount(OutboxRelayScheduler.MAX_RETRIES - 1);

        CompletableFuture<org.springframework.kafka.support.SendResult<String, String>> failed = new CompletableFuture<>();
        failed.completeExceptionally(new RuntimeException("broker down"));
        when(kafkaTemplate.send("quiz.generation.requested", "agg-2", "{\"event_id\":\"" + event.getId() + "\"}"))
            .thenReturn(failed);

        scheduler.processEvent(event);

        assertEquals("FAILED", event.getStatus());
        assertEquals(OutboxRelayScheduler.MAX_RETRIES, event.getRetryCount());
        verify(kafkaTemplate).send(eq(OutboxRelayScheduler.DLQ_TOPIC), eq("agg-2"), anyString());
    }
}
