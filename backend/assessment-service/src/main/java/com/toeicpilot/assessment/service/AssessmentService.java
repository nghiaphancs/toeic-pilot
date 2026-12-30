package com.toeicpilot.assessment.service;

import com.toeicpilot.assessment.api.dto.AssessmentDtos.AnswerSubmission;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.AttemptResultResponse;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.CreateQuestionGroupRequest;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.CreateQuestionItem;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.GradedQuestionResult;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.QuizGenerationAcceptedResponse;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.QuizGenerationRequest;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.SubmitAttemptRequest;
import com.toeicpilot.assessment.domain.OutboxEvent;
import com.toeicpilot.assessment.domain.Question;
import com.toeicpilot.assessment.domain.QuestionGroup;
import com.toeicpilot.assessment.domain.SkillMasteryState;
import com.toeicpilot.assessment.repository.OutboxEventRepository;
import com.toeicpilot.assessment.repository.QuestionGroupRepository;
import com.toeicpilot.assessment.repository.QuestionRepository;
import com.toeicpilot.assessment.repository.SkillMasteryStateRepository;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AssessmentService {

    public static final String TOPIC_ASSESSMENT_SUBMITTED = "assessment.submitted";
    public static final String TOPIC_QUIZ_GENERATION_REQUESTED = "quiz.generation.requested";

    private final QuestionGroupRepository groupRepository;
    private final QuestionRepository questionRepository;
    private final SkillMasteryStateRepository masteryRepository;
    private final OutboxEventRepository outboxRepository;
    private final ToeicScoreConverter scoreConverter;
    private final MasteryEngine masteryEngine;

    public AssessmentService(
        QuestionGroupRepository groupRepository,
        QuestionRepository questionRepository,
        SkillMasteryStateRepository masteryRepository,
        OutboxEventRepository outboxRepository,
        ToeicScoreConverter scoreConverter,
        MasteryEngine masteryEngine
    ) {
        this.groupRepository = groupRepository;
        this.questionRepository = questionRepository;
        this.masteryRepository = masteryRepository;
        this.outboxRepository = outboxRepository;
        this.scoreConverter = scoreConverter;
        this.masteryEngine = masteryEngine;
    }

    @Transactional
    public Map<String, Object> createQuestionGroup(CreateQuestionGroupRequest req) {
        QuestionGroup group = new QuestionGroup();
        group.setId(UUID.randomUUID());
        group.setToeicPart(req.toeicPart());
        group.setPassageText(req.passageText());
        group.setAudioStorageKey(req.audioStorageKey());
        group.setImageStorageKey(req.imageStorageKey());
        group.setSourceType(req.sourceType() != null ? req.sourceType().toUpperCase() : "OFFICIAL");
        group.setApprovalStatus(req.approvalStatus() != null ? req.approvalStatus().toUpperCase() : "APPROVED");
        group.setCreatedBy(req.createdBy());
        group = groupRepository.save(group);

        List<Question> savedQuestions = new ArrayList<>();
        for (CreateQuestionItem item : req.questions()) {
            Question q = new Question();
            q.setId(UUID.randomUUID());
            q.setGroupId(group.getId());
            q.setToeicPart(req.toeicPart());
            q.setQuestionText(item.questionText());
            q.setOptionsJson(item.options());
            q.setCorrectOption(item.correctOption().trim().toUpperCase());
            q.setExplanation(item.explanation());
            q.setDifficulty(item.difficulty() != null ? item.difficulty() : 0.5);
            q.setTagsJson(item.tags() != null ? item.tags() : List.of());
            savedQuestions.add(questionRepository.save(q));
        }

        return Map.of("group", group, "questions", savedQuestions);
    }

    @Transactional(readOnly = true)
    public List<QuestionGroup> listQuestionGroups(Short toeicPart, String approvalStatus) {
        String status = approvalStatus != null ? approvalStatus.toUpperCase() : "APPROVED";
        if (toeicPart != null) {
            return groupRepository.findByToeicPartAndApprovalStatusOrderByCreatedAtDesc(toeicPart, status);
        }
        return groupRepository.findByApprovalStatusOrderByCreatedAtDesc(status);
    }

    @Transactional
    public QuestionGroup updateApprovalStatus(UUID groupId, String approvalStatus) {
        String normalized = approvalStatus.trim().toUpperCase();
        if (!normalized.equals("APPROVED") && !normalized.equals("REJECTED") && !normalized.equals("DRAFT")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid approval status");
        }
        QuestionGroup group = groupRepository.findById(groupId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question group not found"));
        group.setApprovalStatus(normalized);
        return groupRepository.save(group);
    }

    @Transactional
    public AttemptResultResponse submitAttempt(SubmitAttemptRequest req) {
        Instant now = Instant.now();
        UUID attemptId = UUID.randomUUID();
        int listeningCorrect = 0, listeningTotal = 0;
        int readingCorrect = 0, readingTotal = 0;

        List<GradedQuestionResult> details = new ArrayList<>();
        Set<String> wrongTags = new LinkedHashSet<>();

        for (AnswerSubmission sub : req.answers()) {
            Question q = questionRepository.findById(sub.questionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found: " + sub.questionId()));

            boolean isCorrect = q.getCorrectOption().equalsIgnoreCase(sub.selectedOption().trim());
            if (q.getToeicPart() <= 4) {
                listeningTotal++;
                if (isCorrect) listeningCorrect++;
            } else {
                readingTotal++;
                if (isCorrect) readingCorrect++;
            }

            List<String> tags = q.getTagsJson() != null ? q.getTagsJson() : List.of();
            for (String tag : tags) {
                if (!isCorrect) {
                    wrongTags.add(tag);
                }
                SkillMasteryState state = masteryRepository.findByUserIdAndSkillTag(req.userId(), tag)
                    .orElseGet(() -> {
                        SkillMasteryState s = new SkillMasteryState();
                        s.setId(UUID.randomUUID());
                        s.setUserId(req.userId());
                        s.setSkillTag(tag);
                        return s;
                    });
                var updated = masteryEngine.update(
                    state.getMasteryScore(),
                    state.getAttemptCount(),
                    state.getLastPracticedAt(),
                    isCorrect,
                    q.getDifficulty(),
                    now
                );
                state.setMasteryScore(updated.masteryScore());
                state.setConfidenceScore(updated.confidenceScore());
                state.setAttemptCount(updated.attemptCount());
                state.setLastPracticedAt(updated.lastPracticedAt());
                masteryRepository.save(state);
            }

            details.add(new GradedQuestionResult(
                q.getId(),
                q.getToeicPart(),
                sub.selectedOption().trim().toUpperCase(),
                q.getCorrectOption(),
                isCorrect,
                q.getExplanation(),
                tags
            ));
        }

        int listeningScore = listeningTotal > 0 ? scoreConverter.toSectionScore(listeningCorrect, listeningTotal) : 0;
        int readingScore = readingTotal > 0 ? scoreConverter.toSectionScore(readingCorrect, readingTotal) : 0;
        int totalScore = listeningScore + readingScore;

        // Write Transactional Outbox event for Kafka (assessment.submitted)
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("attempt_id", attemptId.toString());
        payload.put("user_id", req.userId().toString());
        payload.put("listening_score", listeningScore);
        payload.put("reading_score", readingScore);
        payload.put("total_score", totalScore);
        payload.put("wrong_skill_tags", new ArrayList<>(wrongTags));
        enqueueOutbox("ASSESSMENT_ATTEMPT", attemptId.toString(), TOPIC_ASSESSMENT_SUBMITTED, payload, now);

        return new AttemptResultResponse(
            attemptId,
            req.userId(),
            listeningCorrect,
            listeningTotal,
            listeningScore,
            readingCorrect,
            readingTotal,
            readingScore,
            totalScore,
            new ArrayList<>(wrongTags),
            details,
            now
        );
    }

    @Transactional
    public QuizGenerationAcceptedResponse requestQuizGeneration(QuizGenerationRequest req) {
        Instant now = Instant.now();
        UUID jobId = UUID.randomUUID();
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("job_id", jobId.toString());
        payload.put("user_id", req.userId().toString());
        payload.put("toeic_part", req.toeicPart());
        payload.put("target_skill_tags", req.targetSkillTags());
        payload.put("question_count", req.questionCount());
        payload.put("include_audio_tts", req.includeAudioTts());

        enqueueOutbox("AI_QUIZ_JOB", jobId.toString(), TOPIC_QUIZ_GENERATION_REQUESTED, payload, now);
        return new QuizGenerationAcceptedResponse(jobId, "QUEUED", TOPIC_QUIZ_GENERATION_REQUESTED);
    }

    @Transactional(readOnly = true)
    public List<SkillMasteryState> getUserMastery(UUID userId) {
        return masteryRepository.findByUserIdOrderByMasteryScoreAsc(userId);
    }

    private void enqueueOutbox(String aggregateType, String aggregateId, String topic, Map<String, Object> payload, Instant now) {
        UUID eventId = UUID.randomUUID();
        Map<String, Object> envelope = new LinkedHashMap<>();
        envelope.put("event_id", eventId.toString());
        envelope.put("event_type", topic);
        envelope.put("aggregate_id", aggregateId);
        envelope.put("occurred_at", now.toString());
        envelope.put("version", 1);
        envelope.put("payload", payload);

        OutboxEvent event = new OutboxEvent();
        event.setId(eventId);
        event.setAggregateType(aggregateType);
        event.setAggregateId(aggregateId);
        event.setTopic(topic);
        event.setPayload(envelope);
        event.setStatus("PENDING");
        event.setNextRetryAt(now);
        outboxRepository.save(event);
    }
}

