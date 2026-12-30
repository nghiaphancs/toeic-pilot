package com.toeicpilot.assessment.api;

import com.toeicpilot.assessment.api.dto.AssessmentDtos.AttemptResultResponse;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.QuizGenerationAcceptedResponse;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.QuizGenerationRequest;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.SubmitAttemptRequest;
import com.toeicpilot.assessment.domain.SkillMasteryState;
import com.toeicpilot.assessment.service.AssessmentService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ExamController {

    private final AssessmentService assessmentService;

    public ExamController(AssessmentService assessmentService) {
        this.assessmentService = assessmentService;
    }

    @PostMapping("/api/v1/attempts/submit")
    public ResponseEntity<AttemptResultResponse> submitAttempt(@Valid @RequestBody SubmitAttemptRequest request) {
        return ResponseEntity.ok(assessmentService.submitAttempt(request));
    }

    @PostMapping("/api/v1/exams/ai-generate")
    public ResponseEntity<QuizGenerationAcceptedResponse> requestAiQuiz(
        @Valid @RequestBody QuizGenerationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(assessmentService.requestQuizGeneration(request));
    }

    @GetMapping("/api/v1/mastery/{userId}")
    public List<SkillMasteryState> getUserMastery(@PathVariable UUID userId) {
        return assessmentService.getUserMastery(userId);
    }
}

