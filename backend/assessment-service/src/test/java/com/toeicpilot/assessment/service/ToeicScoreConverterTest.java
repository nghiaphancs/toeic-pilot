package com.toeicpilot.assessment.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class ToeicScoreConverterTest {

    private final ToeicScoreConverter converter = new ToeicScoreConverter();

    @Test
    void convertsBoundaryAndMidScoresInStepsOfFive() {
        assertEquals(5, converter.toSectionScore(0, 100));
        assertEquals(495, converter.toSectionScore(100, 100));

        int mid = converter.toSectionScore(50, 100);
        assertEquals(0, mid % 5);
        assertTrue(mid >= 240 && mid <= 260);
    }
}

