package com.toeicpilot.identity.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.nimbusds.jose.crypto.RSASSAVerifier;
import com.nimbusds.jwt.SignedJWT;
import com.toeicpilot.identity.domain.User;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    @Test
    void generatesValidRs256AccessTokenAndJwks() throws Exception {
        JwtService jwtService = new JwtService("http://localhost:8081", 900, 604800);

        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("learner@toeic.test");
        user.setRole(User.Role.LEARNER);

        String token = jwtService.generateAccessToken(user);
        SignedJWT parsed = SignedJWT.parse(token);

        assertTrue(parsed.verify(new RSASSAVerifier(jwtService.getPublicKey())));
        assertEquals("http://localhost:8081", parsed.getJWTClaimsSet().getIssuer());
        assertEquals(user.getId().toString(), parsed.getJWTClaimsSet().getSubject());
        assertEquals("learner@toeic.test", parsed.getJWTClaimsSet().getStringClaim("email"));
        assertEquals("LEARNER", parsed.getJWTClaimsSet().getStringClaim("role"));

        Map<String, Object> jwks = jwtService.getJwkSetJson();
        assertNotNull(jwks.get("keys"));
        List<?> keys = (List<?>) jwks.get("keys");
        assertFalse(keys.isEmpty());
    }
}

