package com.toeicpilot.learning.api;

import com.toeicpilot.learning.api.dto.LearningDtos.InternalProgressSummary;
import com.toeicpilot.learning.service.LearningService;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/internal/v1/users")
public class InternalLearningController {

    private final LearningService learningService;
    private final String internalSecret;

    public InternalLearningController(
        LearningService learningService,
        @Value("${INTERNAL_SERVICE_SECRET:internal-dev-secret-change-me-32bytes}") String internalSecret
    ) {
        this.learningService = learningService;
        this.internalSecret = internalSecret;
    }

    @GetMapping("/{userId}/progress")
    public InternalProgressSummary getUserProgress(
        @PathVariable UUID userId,
        @RequestHeader(value = "X-Internal-Secret", required = false) String providedSecret
    ) {
        if (providedSecret == null || !providedSecret.equals(internalSecret)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid internal service secret");
        }
        return learningService.getInternalProgressSummary(userId);
    }
}

