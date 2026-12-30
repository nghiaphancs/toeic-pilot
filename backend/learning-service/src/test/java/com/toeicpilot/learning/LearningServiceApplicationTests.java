package com.toeicpilot.learning;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class LearningServiceApplicationTests {
    @Test
    void applicationClassLoads() {
        assertNotNull(LearningServiceApplication.class);
    }
}

