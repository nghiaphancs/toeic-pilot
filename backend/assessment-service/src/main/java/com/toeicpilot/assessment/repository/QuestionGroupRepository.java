package com.toeicpilot.assessment.repository;

import com.toeicpilot.assessment.domain.QuestionGroup;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionGroupRepository extends JpaRepository<QuestionGroup, UUID> {
    List<QuestionGroup> findByApprovalStatusOrderByCreatedAtDesc(String approvalStatus);
    List<QuestionGroup> findByToeicPartAndApprovalStatusOrderByCreatedAtDesc(short toeicPart, String approvalStatus);
}

