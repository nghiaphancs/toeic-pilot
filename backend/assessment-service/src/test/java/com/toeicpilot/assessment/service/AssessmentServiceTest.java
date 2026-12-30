package com.toeicpilot.assessment.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.toeicpilot.assessment.api.dto.AssessmentDtos.AnswerSubmission;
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
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AssessmentServiceTest {

    @Mock private QuestionGroupRepository groupRepository;
    @Mock private QuestionRepository questionRepository;
    @Mock private SkillMasteryStateRepository masteryRepository;
    @Mock private OutboxEventRepository outboxRepository;

    private AssessmentService assessmentService;

    @BeforeEach
    void setUp() {
        assessmentService = new AssessmentService(
            groupRepository,
            questionRepository,
            masteryRepository,
            outboxRepository,
            new ToeicScoreConverter(),
            new MasteryEngine()
        );
    }

    @Test
    void submitAttemptGradesUpdatesMasteryAndWritesOutboxEvent() {
        UUID userId = UUID.randomUUID();
        UUID q1Id = UUID.randomUUID();
        UUID q2Id = UUID.randomUUID();

        Question q1 = new Question();
        q1.setId(q1Id);
        q1.setToeicPart((short) 5);
        q1.setOptionsJson(Map.of("A", "go", "B", "goes"));
        q1.setCorrectOption("B");
        q1.setDifficulty(0.5);
        q1.setTagsJson(List.of("part5.tense"));

        Question q2 = new Question();
        q2.setId(q2Id);
        q2.setToeicPart((short) 2);
        q2.setOptionsJson(Map.of("A", "Yes", "B", "Tomorrow"));
        q2.setCorrectOption("B");
        q2.setDifficulty(0.6);
        q2.setTagsJson(List.of("part2.indirect_answer"));

        when(questionRepository.findById(q1Id)).thenReturn(Optional.of(q1));
        when(questionRepository.findById(q2Id)).thenReturn(Optional.of(q2));
        when(masteryRepository.findByUserIdAndSkillTag(any(), any())).thenReturn(Optional.empty());
        when(masteryRepository.save(any(SkillMasteryState.class))).thenAnswer(inv -> inv.getArgument(0));
        when(outboxRepository.save(any(OutboxEvent.class))).thenAnswer(inv -> inv.getArgument(0));

        var result = assessmentService.submitAttempt(new SubmitAttemptRequest(
            userId,
            List.of(new AnswerSubmission(q1Id, "B"), new AnswerSubmission(q2Id, "A"))
        ));

        assertEquals(1, result.readingCorrect());
        assertEquals(0, result.listeningCorrect());
        assertEquals(495, result.readingScore());
        assertEquals(5, result.listeningScore());
        assertEquals(List.of("part2.indirect_answer"), result.wrongSkillTags());

        ArgumentCaptor<OutboxEvent> outboxCaptor = ArgumentCaptor.forClass(OutboxEvent.class);
        verify(outboxRepository).save(outboxCaptor.capture());
        assertEquals(AssessmentService.TOPIC_ASSESSMENT_SUBMITTED, outboxCaptor.getValue().getTopic());
        assertEquals("PENDING", outboxCaptor.getValue().getStatus());
    }

    @Test
    void requestQuizGenerationEnqueuesOutboxEvent() {
        when(outboxRepository.save(any(OutboxEvent.class))).thenAnswer(inv -> inv.getArgument(0));

        var resp = assessmentService.requestQuizGeneration(
            new QuizGenerationRequest(UUID.randomUUID(), (short) 5, List.of("part5.word_form"), 5, false)
        );

        assertEquals("QUEUED", resp.status());
        assertEquals(AssessmentService.TOPIC_QUIZ_GENERATION_REQUESTED, resp.topic());
        verify(outboxRepository).save(any(OutboxEvent.class));
    }

    @Test
    void approvesDraftQuestionGroup() {
        UUID groupId = UUID.randomUUID();
        QuestionGroup group = new QuestionGroup();
        group.setId(groupId);
        group.setApprovalStatus("DRAFT");

        when(groupRepository.findById(groupId)).thenReturn(Optional.of(group));
        when(groupRepository.save(any(QuestionGroup.class))).thenAnswer(inv -> inv.getArgument(0));

        QuestionGroup updated = assessmentService.updateApprovalStatus(groupId, "APPROVED");
        assertEquals("APPROVED", updated.getApprovalStatus());
        assertTrue(group.getApprovalStatus().equals("APPROVED"));
    }
}

