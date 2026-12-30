package com.toeicpilot.assessment.repository;

import com.toeicpilot.assessment.domain.OutboxEvent;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OutboxEventRepository extends JpaRepository<OutboxEvent, UUID> {

    @Query(
        value = "SELECT * FROM outbox_events WHERE status = 'PENDING' AND next_retry_at <= NOW() ORDER BY created_at ASC LIMIT :limit FOR UPDATE SKIP LOCKED",
        nativeQuery = true
    )
    List<OutboxEvent> claimPendingBatch(@Param("limit") int limit);
}

