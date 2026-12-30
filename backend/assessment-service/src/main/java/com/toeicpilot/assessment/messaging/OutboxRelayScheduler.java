package com.toeicpilot.assessment.messaging;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.toeicpilot.assessment.domain.OutboxEvent;
import com.toeicpilot.assessment.repository.OutboxEventRepository;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "app.outbox.enabled", havingValue = "true", matchIfMissing = true)
public class OutboxRelayScheduler {

    public static final String DLQ_TOPIC = "dlq.events";
    public static final int MAX_RETRIES = 5;

    private static final Logger log = LoggerFactory.getLogger(OutboxRelayScheduler.class);

    private final OutboxEventRepository outboxRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public OutboxRelayScheduler(
        OutboxEventRepository outboxRepository,
        KafkaTemplate<String, String> kafkaTemplate,
        ObjectMapper objectMapper
    ) {
        this.outboxRepository = outboxRepository;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @Scheduled(fixedDelayString = "${app.outbox.poll-ms:3000}")
    @Transactional
    public void relayPendingEvents() {
        List<OutboxEvent> batch = outboxRepository.claimPendingBatch(20);
        for (OutboxEvent event : batch) {
            processEvent(event);
        }
    }

    public void processEvent(OutboxEvent event) {
        Instant now = Instant.now();
        try {
            String json = objectMapper.writeValueAsString(event.getPayload());
            kafkaTemplate.send(event.getTopic(), event.getAggregateId(), json).get();
            event.setStatus("SENT");
            event.setSentAt(now);
            outboxRepository.save(event);
        } catch (Exception ex) {
            int nextRetry = event.getRetryCount() + 1;
            event.setRetryCount(nextRetry);
            if (nextRetry >= MAX_RETRIES) {
                event.setStatus("FAILED");
                log.error("Outbox event {} exceeded max retries; routing to {}", event.getId(), DLQ_TOPIC, ex);
                publishDlq(event, ex.getMessage());
            } else {
                long backoffSeconds = (long) Math.pow(2, nextRetry) * 5L;
                event.setNextRetryAt(now.plusSeconds(backoffSeconds));
                log.warn("Outbox event {} failed (attempt {}); retry in {}s", event.getId(), nextRetry, backoffSeconds);
            }
            outboxRepository.save(event);
        }
    }

    private void publishDlq(OutboxEvent event, String reason) {
        try {
            String dlqJson = objectMapper.writeValueAsString(Map.of(
                "event_id", event.getId().toString(),
                "original_topic", event.getTopic(),
                "aggregate_id", event.getAggregateId(),
                "reason", reason != null ? reason : "unknown"
            ));
            kafkaTemplate.send(DLQ_TOPIC, event.getAggregateId(), dlqJson);
        } catch (Exception dlqEx) {
            log.error("Failed to publish event {} to DLQ", event.getId(), dlqEx);
        }
    }
}
