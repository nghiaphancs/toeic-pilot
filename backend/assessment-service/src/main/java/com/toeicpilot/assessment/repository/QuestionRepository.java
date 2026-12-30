package com.toeicpilot.assessment.repository;

import com.toeicpilot.assessment.domain.Question;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionRepository extends JpaRepository<Question, UUID> {
    List<Question> findByGroupId(UUID groupId);
    List<Question> findByToeicPart(short toeicPart);
}

