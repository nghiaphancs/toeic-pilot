package com.toeicpilot.learning.service;

import com.toeicpilot.learning.api.dto.LearningDtos.CreateCourseRequest;
import com.toeicpilot.learning.api.dto.LearningDtos.CreateFlashcardRequest;
import com.toeicpilot.learning.api.dto.LearningDtos.CreateLessonRequest;
import com.toeicpilot.learning.api.dto.LearningDtos.InternalProgressSummary;
import com.toeicpilot.learning.api.dto.LearningDtos.UpdateProgressRequest;
import com.toeicpilot.learning.domain.Course;
import com.toeicpilot.learning.domain.Flashcard;
import com.toeicpilot.learning.domain.Lesson;
import com.toeicpilot.learning.domain.LessonProgress;
import com.toeicpilot.learning.repository.CourseRepository;
import com.toeicpilot.learning.repository.FlashcardRepository;
import com.toeicpilot.learning.repository.LessonProgressRepository;
import com.toeicpilot.learning.repository.LessonRepository;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LearningService {

    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final LessonProgressRepository progressRepository;
    private final FlashcardRepository flashcardRepository;
    private final Sm2Scheduler sm2Scheduler;

    public LearningService(
        CourseRepository courseRepository,
        LessonRepository lessonRepository,
        LessonProgressRepository progressRepository,
        FlashcardRepository flashcardRepository,
        Sm2Scheduler sm2Scheduler
    ) {
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.progressRepository = progressRepository;
        this.flashcardRepository = flashcardRepository;
        this.sm2Scheduler = sm2Scheduler;
    }

    @Transactional(readOnly = true)
    public List<Course> listCourses(boolean onlyPublished) {
        return onlyPublished
            ? courseRepository.findByPublishedTrueOrderByCreatedAtDesc()
            : courseRepository.findAll();
    }

    @Transactional
    public Course createCourse(CreateCourseRequest req) {
        Course course = new Course();
        course.setId(UUID.randomUUID());
        course.setTitle(req.title().trim());
        course.setDescription(req.description());
        course.setTargetBand(req.targetBand());
        course.setPublished(Boolean.TRUE.equals(req.published()));
        return courseRepository.save(course);
    }

    @Transactional(readOnly = true)
    public List<Lesson> listLessons(UUID courseId) {
        return lessonRepository.findByCourseIdOrderByOrderIndexAsc(courseId);
    }

    @Transactional
    public Lesson createLesson(UUID courseId, CreateLessonRequest req) {
        if (!courseRepository.existsById(courseId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found");
        }
        Lesson lesson = new Lesson();
        lesson.setId(UUID.randomUUID());
        lesson.setCourseId(courseId);
        lesson.setTitle(req.title().trim());
        lesson.setSkillType(req.skillType().trim().toUpperCase());
        lesson.setToeicPart(req.toeicPart());
        lesson.setContentMarkdown(req.contentMarkdown());
        lesson.setAudioStorageKey(req.audioStorageKey());
        lesson.setOrderIndex(req.orderIndex() != null ? req.orderIndex() : 0);
        return lessonRepository.save(lesson);
    }

    @Transactional
    public LessonProgress updateProgress(UUID lessonId, UpdateProgressRequest req) {
        if (!lessonRepository.existsById(lessonId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found");
        }
        LessonProgress progress = progressRepository.findByUserIdAndLessonId(req.userId(), lessonId)
            .orElseGet(() -> {
                LessonProgress lp = new LessonProgress();
                lp.setId(UUID.randomUUID());
                lp.setUserId(req.userId());
                lp.setLessonId(lessonId);
                return lp;
            });

        progress.setStudySeconds(progress.getStudySeconds() + Math.max(0, req.studySecondsDelta()));
        if (req.completed() && !progress.isCompleted()) {
            progress.setCompleted(true);
            progress.setCompletedAt(Instant.now());
        }
        return progressRepository.save(progress);
    }

    @Transactional
    public Flashcard createFlashcard(CreateFlashcardRequest req) {
        Flashcard card = new Flashcard();
        card.setId(UUID.randomUUID());
        card.setUserId(req.userId());
        card.setTerm(req.term().trim());
        card.setMeaning(req.meaning().trim());
        card.setExampleSentence(req.exampleSentence());
        card.setSourceTag(req.sourceTag());
        card.setNextReviewAt(Instant.now());
        return flashcardRepository.save(card);
    }

    @Transactional(readOnly = true)
    public List<Flashcard> listFlashcards(UUID userId, boolean dueOnly) {
        return dueOnly
            ? flashcardRepository.findByUserIdAndNextReviewAtLessThanEqualOrderByNextReviewAtAsc(userId, Instant.now())
            : flashcardRepository.findByUserIdOrderByNextReviewAtAsc(userId);
    }

    @Transactional
    public Flashcard reviewFlashcard(UUID flashcardId, UUID userId, int quality) {
        Flashcard card = flashcardRepository.findByIdAndUserId(flashcardId, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Flashcard not found"));

        Sm2Scheduler.Sm2Result next = sm2Scheduler.schedule(
            card.getEaseFactor(),
            card.getIntervalDays(),
            card.getRepetitions(),
            quality,
            Instant.now()
        );
        card.setEaseFactor(next.easeFactor());
        card.setIntervalDays(next.intervalDays());
        card.setRepetitions(next.repetitions());
        card.setNextReviewAt(next.nextReviewAt());
        return flashcardRepository.save(card);
    }

    @Transactional(readOnly = true)
    public InternalProgressSummary getInternalProgressSummary(UUID userId) {
        List<LessonProgress> allProgress = progressRepository.findByUserId(userId);
        long completed = allProgress.stream().filter(LessonProgress::isCompleted).count();
        long studySeconds = allProgress.stream().mapToLong(LessonProgress::getStudySeconds).sum();

        List<Flashcard> due = flashcardRepository.findByUserIdAndNextReviewAtLessThanEqualOrderByNextReviewAtAsc(
            userId, Instant.now()
        );
        List<String> tags = due.stream()
            .map(Flashcard::getSourceTag)
            .filter(Objects::nonNull)
            .distinct()
            .limit(10)
            .toList();

        return new InternalProgressSummary(userId, completed, studySeconds, due.size(), tags, Instant.now());
    }
}

