package com.toeicpilot.assessment.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public final class AssessmentDtos {

    private AssessmentDtos() {}

    public record CreateQuestionItem(
        String questionText,
        @NotEmpty Map<String, String> options,
        @NotBlank String correctOption,
        String explanation,
        Double difficulty,
        List<String> tags
    ) {}

    public record CreateQuestionGroupRequest(
        @Min(1) @Max(7) short toeicPart,
        String passageText,
        String audioStorageKey,
        String imageStorageKey,
        String sourceType,
        String approvalStatus,
        UUID createdBy,
        @NotEmpty @Valid List<CreateQuestionItem> questions
    ) {}

    public record ApprovalRequest(
        @NotBlank String approvalStatus // APPROVED | REJECTED
    ) {}

    public record AnswerSubmission(
        @NotNull UUID questionId,
        @NotBlank String selectedOption
    ) {}

    public record SubmitAttemptRequest(
        @NotNull UUID userId,
        @NotEmpty @Valid List<AnswerSubmission> answers
    ) {}

    public record GradedQuestionResult(
        UUID questionId,
        short toeicPart,
        String selectedOption,
        String correctOption,
        boolean correct,
        String explanation,
        List<String> tags
    ) {}

    public record AttemptResultResponse(
        UUID attemptId,
        UUID userId,
        int listeningCorrect,
        int listeningTotal,
        int listeningScore,
        int readingCorrect,
        int readingTotal,
        int readingScore,
        int totalScore,
        List<String> wrongSkillTags,
        List<GradedQuestionResult> details,
        Instant submittedAt
    ) {}

    public record QuizGenerationRequest(
        @NotNull UUID userId,
        @Min(1) @Max(7) short toeicPart,
        @NotEmpty List<String> targetSkillTags,
        @Min(1) @Max(20) int questionCount,
        boolean includeAudioTts
    ) {}

    public record QuizGenerationAcceptedResponse(
        UUID jobId,
        String status,
        String topic
    ) {}
}

