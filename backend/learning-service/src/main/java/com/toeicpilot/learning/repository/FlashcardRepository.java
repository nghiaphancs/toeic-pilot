package com.toeicpilot.learning.repository;

import com.toeicpilot.learning.domain.Flashcard;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlashcardRepository extends JpaRepository<Flashcard, UUID> {
    List<Flashcard> findByUserIdOrderByNextReviewAtAsc(UUID userId);
    List<Flashcard> findByUserIdAndNextReviewAtLessThanEqualOrderByNextReviewAtAsc(UUID userId, Instant now);
    Optional<Flashcard> findByIdAndUserId(UUID id, UUID userId);
}

