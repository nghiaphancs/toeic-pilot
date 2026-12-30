package com.toeicpilot.learning.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class LearningDtos {

    private LearningDtos() {}

    public record CreateCourseRequest(
        @NotBlank String title,
        String description,
        String targetBand,
        Boolean published
    ) {}

    public record CreateLessonRequest(
        @NotBlank String title,
        @NotBlank String skillType,
        @Min(1) @Max(7) short toeicPart,
        String contentMarkdown,
        String audioStorageKey,
        Integer orderIndex
    ) {}

    public record UpdateProgressRequest(
        @NotNull UUID userId,
        boolean completed,
        @Min(0) int studySecondsDelta
    ) {}

    public record CreateFlashcardRequest(
        @NotNull UUID userId,
        @NotBlank String term,
        @NotBlank String meaning,
        String exampleSentence,
        String sourceTag
    ) {}

    public record ReviewFlashcardRequest(
        @NotNull UUID userId,
        @Min(0) @Max(5) int quality
    ) {}

    public record InternalProgressSummary(
        UUID userId,
        long completedLessons,
        long totalStudySeconds,
        long dueFlashcards,
        List<String> activeSourceTags,
        Instant generatedAt
    ) {}
}

