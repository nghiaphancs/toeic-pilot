package com.toeicpilot.assessment;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class AssessmentServiceApplicationTests {
    @Test
    void applicationClassLoads() {
        assertNotNull(AssessmentServiceApplication.class);
    }
}

