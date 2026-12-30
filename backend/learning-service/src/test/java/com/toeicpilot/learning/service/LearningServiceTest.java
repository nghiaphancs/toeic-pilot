package com.toeicpilot.learning.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.toeicpilot.learning.api.dto.LearningDtos.UpdateProgressRequest;
import com.toeicpilot.learning.domain.Flashcard;
import com.toeicpilot.learning.domain.LessonProgress;
import com.toeicpilot.learning.repository.CourseRepository;
import com.toeicpilot.learning.repository.FlashcardRepository;
import com.toeicpilot.learning.repository.LessonProgressRepository;
import com.toeicpilot.learning.repository.LessonRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class LearningServiceTest {

    @Mock private CourseRepository courseRepository;
    @Mock private LessonRepository lessonRepository;
    @Mock private LessonProgressRepository progressRepository;
    @Mock private FlashcardRepository flashcardRepository;

    private LearningService learningService;

    @BeforeEach
    void setUp() {
        learningService = new LearningService(
            courseRepository,
            lessonRepository,
            progressRepository,
            flashcardRepository,
            new Sm2Scheduler()
        );
    }

    @Test
    void updatesLessonProgressAndAccumulatesStudySeconds() {
        UUID userId = UUID.randomUUID();
        UUID lessonId = UUID.randomUUID();
        LessonProgress existing = new LessonProgress();
        existing.setId(UUID.randomUUID());
        existing.setUserId(userId);
        existing.setLessonId(lessonId);
        existing.setStudySeconds(120);

        when(lessonRepository.existsById(lessonId)).thenReturn(true);
        when(progressRepository.findByUserIdAndLessonId(userId, lessonId)).thenReturn(Optional.of(existing));
        when(progressRepository.save(any(LessonProgress.class))).thenAnswer(inv -> inv.getArgument(0));

        LessonProgress updated = learningService.updateProgress(
            lessonId, new UpdateProgressRequest(userId, true, 180)
        );

        assertEquals(300, updated.getStudySeconds());
        assertTrue(updated.isCompleted());
    }

    @Test
    void reviewsFlashcardUsingSm2() {
        UUID userId = UUID.randomUUID();
        UUID cardId = UUID.randomUUID();
        Flashcard card = new Flashcard();
        card.setId(cardId);
        card.setUserId(userId);
        card.setTerm("subsidiary");
        card.setMeaning("cong ty con");
        card.setEaseFactor(2.5);
        card.setIntervalDays(0);
        card.setRepetitions(0);
        card.setNextReviewAt(Instant.now());

        when(flashcardRepository.findByIdAndUserId(cardId, userId)).thenReturn(Optional.of(card));
        when(flashcardRepository.save(any(Flashcard.class))).thenAnswer(inv -> inv.getArgument(0));

        Flashcard reviewed = learningService.reviewFlashcard(cardId, userId, 5);
        assertEquals(1, reviewed.getRepetitions());
        assertEquals(1, reviewed.getIntervalDays());
    }

    @Test
    void computesInternalProgressSummary() {
        UUID userId = UUID.randomUUID();
        LessonProgress p1 = new LessonProgress();
        p1.setCompleted(true);
        p1.setStudySeconds(400);

        Flashcard dueCard = new Flashcard();
        dueCard.setSourceTag("part5.word_form");

        when(progressRepository.findByUserId(userId)).thenReturn(List.of(p1));
        when(flashcardRepository.findByUserIdAndNextReviewAtLessThanEqualOrderByNextReviewAtAsc(any(), any()))
            .thenReturn(List.of(dueCard));

        var summary = learningService.getInternalProgressSummary(userId);
        assertEquals(1, summary.completedLessons());
        assertEquals(400, summary.totalStudySeconds());
        assertEquals(1, summary.dueFlashcards());
        assertEquals(List.of("part5.word_form"), summary.activeSourceTags());
    }
}

