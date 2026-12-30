package com.toeicpilot.learning.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.stereotype.Component;

@Component
public class Sm2Scheduler {

    public record Sm2Result(double easeFactor, int intervalDays, int repetitions, Instant nextReviewAt) {}

    public Sm2Result schedule(double currentEaseFactor, int currentIntervalDays, int currentRepetitions, int quality, Instant now) {
        if (quality < 0 || quality > 5) {
            throw new IllegalArgumentException("SM-2 quality must be between 0 and 5");
        }

        double ef = currentEaseFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
        ef = Math.max(1.3, Math.round(ef * 100.0) / 100.0);

        int repetitions;
        int intervalDays;
        if (quality < 3) {
            repetitions = 0;
            intervalDays = 1;
        } else {
            if (currentRepetitions == 0) {
                intervalDays = 1;
            } else if (currentRepetitions == 1) {
                intervalDays = 6;
            } else {
                intervalDays = Math.max(1, (int) Math.round(currentIntervalDays * ef));
            }
            repetitions = currentRepetitions + 1;
        }

        return new Sm2Result(ef, intervalDays, repetitions, now.plus(intervalDays, ChronoUnit.DAYS));
    }
}

