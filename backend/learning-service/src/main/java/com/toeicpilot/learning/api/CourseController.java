package com.toeicpilot.learning.api;

import com.toeicpilot.learning.api.dto.LearningDtos.CreateCourseRequest;
import com.toeicpilot.learning.api.dto.LearningDtos.CreateLessonRequest;
import com.toeicpilot.learning.api.dto.LearningDtos.UpdateProgressRequest;
import com.toeicpilot.learning.domain.Course;
import com.toeicpilot.learning.domain.Lesson;
import com.toeicpilot.learning.domain.LessonProgress;
import com.toeicpilot.learning.service.LearningService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CourseController {

    private final LearningService learningService;

    public CourseController(LearningService learningService) {
        this.learningService = learningService;
    }

    @GetMapping("/api/v1/courses")
    public List<Course> listCourses(@RequestParam(defaultValue = "false") boolean publishedOnly) {
        return learningService.listCourses(publishedOnly);
    }

    @PostMapping("/api/v1/courses")
    public ResponseEntity<Course> createCourse(@Valid @RequestBody CreateCourseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(learningService.createCourse(request));
    }

    @GetMapping("/api/v1/courses/{courseId}/lessons")
    public List<Lesson> listLessons(@PathVariable UUID courseId) {
        return learningService.listLessons(courseId);
    }

    @PostMapping("/api/v1/courses/{courseId}/lessons")
    public ResponseEntity<Lesson> createLesson(
        @PathVariable UUID courseId,
        @Valid @RequestBody CreateLessonRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(learningService.createLesson(courseId, request));
    }

    @PutMapping("/api/v1/lessons/{lessonId}/progress")
    public LessonProgress updateProgress(
        @PathVariable UUID lessonId,
        @Valid @RequestBody UpdateProgressRequest request
    ) {
        return learningService.updateProgress(lessonId, request);
    }
}

