package com.toeicpilot.assessment.service;

import org.springframework.stereotype.Component;

@Component
public class ToeicScoreConverter {

    /**
     * Converts raw correct answers to a TOEIC scaled section score (5..495, step 5).
     */
    public int toSectionScore(int correctCount, int totalQuestions) {
        if (totalQuestions <= 0 || correctCount <= 0) {
            return 5;
        }
        double ratio = Math.min(1.0, (double) correctCount / totalQuestions);
        int rawScaled = (int) Math.round(5 + ratio * 490);
        int roundedToFive = Math.round(rawScaled / 5.0f) * 5;
        return Math.max(5, Math.min(495, roundedToFive));
    }
}

