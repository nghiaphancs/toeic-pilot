package com.toeicpilot.learning.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import org.junit.jupiter.api.Test;

class Sm2SchedulerTest {

    private final Sm2Scheduler scheduler = new Sm2Scheduler();

    @Test
    void progressesIntervalsForCorrectReviews() {
        Instant now = Instant.parse("2026-12-30T00:00:00Z");

        var r1 = scheduler.schedule(2.5, 0, 0, 5, now);
        assertEquals(1, r1.intervalDays());
        assertEquals(1, r1.repetitions());
        assertTrue(r1.easeFactor() >= 2.5);

        var r2 = scheduler.schedule(r1.easeFactor(), r1.intervalDays(), r1.repetitions(), 4, now);
        assertEquals(6, r2.intervalDays());
        assertEquals(2, r2.repetitions());

        var r3 = scheduler.schedule(r2.easeFactor(), r2.intervalDays(), r2.repetitions(), 4, now);
        assertTrue(r3.intervalDays() >= 15);
        assertEquals(3, r3.repetitions());
    }

    @Test
    void resetsRepetitionsOnLowQualityAndFloorsEaseFactor() {
        Instant now = Instant.parse("2026-12-30T00:00:00Z");
        var res = scheduler.schedule(1.35, 12, 4, 1, now);

        assertEquals(0, res.repetitions());
        assertEquals(1, res.intervalDays());
        assertEquals(1.3, res.easeFactor());
    }

    @Test
    void rejectsOutOfRangeQuality() {
        assertThrows(IllegalArgumentException.class, () -> scheduler.schedule(2.5, 0, 0, 6, Instant.now()));
    }
}

