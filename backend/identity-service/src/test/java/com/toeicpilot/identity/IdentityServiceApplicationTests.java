package com.toeicpilot.identity;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class IdentityServiceApplicationTests {
    @Test
    void applicationClassLoads() {
        assertNotNull(IdentityServiceApplication.class);
    }
}

