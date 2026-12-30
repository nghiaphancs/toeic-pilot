package com.toeicpilot.learning.repository;

import com.toeicpilot.learning.domain.Course;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseRepository extends JpaRepository<Course, UUID> {
    List<Course> findByPublishedTrueOrderByCreatedAtDesc();
}

