package com.toeicpilot.assessment.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.Test;

class MasteryEngineTest {

    private final MasteryEngine engine = new MasteryEngine();

    @Test
    void increasesMasteryAndConfidenceOnCorrectAnswers() {
        Instant now = Instant.parse("2026-12-30T00:00:00Z");
        var first = engine.update(0.0, 0, null, true, 0.7, now);
        assertTrue(first.masteryScore() > 0.7);
        assertEquals(1, first.attemptCount());
        assertTrue(first.confidenceScore() > 0.0);

        var second = engine.update(first.masteryScore(), first.attemptCount(), now, true, 0.8, now);
        assertTrue(second.confidenceScore() > first.confidenceScore());
        assertEquals(2, second.attemptCount());
    }

    @Test
    void appliesRecencyDecayAndLowersMasteryOnWrongAnswer() {
        Instant last = Instant.parse("2026-11-01T00:00:00Z");
        Instant now = last.plus(45, ChronoUnit.DAYS);
        var updated = engine.update(0.9, 5, last, false, 0.5, now);

        assertTrue(updated.masteryScore() < 0.5);
        assertEquals(6, updated.attemptCount());
    }
}

