package com.toeicpilot.assessment.api;

import com.toeicpilot.assessment.api.dto.AssessmentDtos.ApprovalRequest;
import com.toeicpilot.assessment.api.dto.AssessmentDtos.CreateQuestionGroupRequest;
import com.toeicpilot.assessment.domain.QuestionGroup;
import com.toeicpilot.assessment.service.AssessmentService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/questions")
public class QuestionController {

    private final AssessmentService assessmentService;

    public QuestionController(AssessmentService assessmentService) {
        this.assessmentService = assessmentService;
    }

    @GetMapping("/groups")
    public List<QuestionGroup> listGroups(
        @RequestParam(required = false) Short toeicPart,
        @RequestParam(defaultValue = "APPROVED") String approvalStatus
    ) {
        return assessmentService.listQuestionGroups(toeicPart, approvalStatus);
    }

    @PostMapping("/groups")
    public ResponseEntity<Map<String, Object>> createGroup(@Valid @RequestBody CreateQuestionGroupRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(assessmentService.createQuestionGroup(request));
    }

    @PatchMapping("/groups/{groupId}/approval")
    public QuestionGroup approveOrReject(
        @PathVariable UUID groupId,
        @Valid @RequestBody ApprovalRequest request
    ) {
        return assessmentService.updateApprovalStatus(groupId, request.approvalStatus());
    }
}

