package com.toeicpilot.learning.api;

import com.toeicpilot.learning.api.dto.LearningDtos.CreateFlashcardRequest;
import com.toeicpilot.learning.api.dto.LearningDtos.ReviewFlashcardRequest;
import com.toeicpilot.learning.domain.Flashcard;
import com.toeicpilot.learning.service.LearningService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/flashcards")
public class FlashcardController {

    private final LearningService learningService;

    public FlashcardController(LearningService learningService) {
        this.learningService = learningService;
    }

    @GetMapping
    public List<Flashcard> listFlashcards(
        @RequestParam UUID userId,
        @RequestParam(defaultValue = "false") boolean dueOnly
    ) {
        return learningService.listFlashcards(userId, dueOnly);
    }

    @PostMapping
    public ResponseEntity<Flashcard> createFlashcard(@Valid @RequestBody CreateFlashcardRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(learningService.createFlashcard(request));
    }

    @PostMapping("/{flashcardId}/review")
    public Flashcard reviewFlashcard(
        @PathVariable UUID flashcardId,
        @Valid @RequestBody ReviewFlashcardRequest request
    ) {
        return learningService.reviewFlashcard(flashcardId, request.userId(), request.quality());
    }
}

