package com.toeicpilot.assessment.service;

import java.time.Duration;
import java.time.Instant;
import org.springframework.stereotype.Component;

@Component
public class MasteryEngine {

    public record MasteryUpdate(double masteryScore, double confidenceScore, int attemptCount, Instant lastPracticedAt) {}

    /**
     * Updates skill mastery (0.0..1.0) and confidence (0.0..1.0) with difficulty weighting and recency decay.
     */
    public MasteryUpdate update(
        double currentMastery,
        int currentAttempts,
        Instant lastPracticedAt,
        boolean correct,
        double difficulty,
        Instant now
    ) {
        double clampedDifficulty = Math.max(0.1, Math.min(1.0, difficulty));
        double decayedMastery = currentMastery;
        if (lastPracticedAt != null && currentAttempts > 0) {
            long days = Math.max(0, Duration.between(lastPracticedAt, now).toDays());
            double decayFactor = Math.exp(-days / 45.0);
            decayedMastery = currentMastery * decayFactor;
        }

        double observation = correct ? (0.7 + 0.3 * clampedDifficulty) : (0.15 * (1.0 - clampedDifficulty));
        double alpha = currentAttempts == 0 ? 1.0 : Math.max(0.2, 1.0 / (currentAttempts + 1));
        double nextMastery = currentAttempts == 0
            ? (correct ? Math.min(1.0, 0.65 + 0.25 * clampedDifficulty) : 0.2)
            : (1.0 - alpha) * decayedMastery + alpha * observation;

        nextMastery = Math.max(0.0, Math.min(1.0, Math.round(nextMastery * 1000.0) / 1000.0));
        int nextAttempts = currentAttempts + 1;
        double confidence = Math.min(1.0, Math.round((1.0 - Math.exp(-nextAttempts / 5.0)) * 1000.0) / 1000.0);

        return new MasteryUpdate(nextMastery, confidence, nextAttempts, now);
    }
}

