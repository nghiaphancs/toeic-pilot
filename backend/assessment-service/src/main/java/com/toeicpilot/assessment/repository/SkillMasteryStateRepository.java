package com.toeicpilot.assessment.repository;

import com.toeicpilot.assessment.domain.SkillMasteryState;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SkillMasteryStateRepository extends JpaRepository<SkillMasteryState, UUID> {
    Optional<SkillMasteryState> findByUserIdAndSkillTag(UUID userId, String skillTag);
    List<SkillMasteryState> findByUserIdOrderByMasteryScoreAsc(UUID userId);
}

