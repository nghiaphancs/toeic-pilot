package com.toeicpilot.identity.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.toeicpilot.identity.api.dto.AuthDtos.AuthResponse;
import com.toeicpilot.identity.api.dto.AuthDtos.LoginRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.RegisterRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.UserProfileResponse;
import com.toeicpilot.identity.domain.EmailVerificationToken;
import com.toeicpilot.identity.domain.RefreshToken;
import com.toeicpilot.identity.domain.User;
import com.toeicpilot.identity.domain.UserProfile;
import com.toeicpilot.identity.repository.EmailVerificationTokenRepository;
import com.toeicpilot.identity.repository.RefreshTokenRepository;
import com.toeicpilot.identity.repository.UserProfileRepository;
import com.toeicpilot.identity.repository.UserRepository;
import com.toeicpilot.identity.security.JwtService;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private UserProfileRepository userProfileRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private EmailVerificationTokenRepository emailVerificationTokenRepository;
    @Mock
    private ResendEmailService resendEmailService;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService("http://localhost:8081", 900, 604800);
        authService = new AuthService(
            userRepository,
            userProfileRepository,
            refreshTokenRepository,
            emailVerificationTokenRepository,
            passwordEncoder,
            jwtService,
            resendEmailService
        );
    }

    @Test
    void registerCreatesUserProfileAndDispatchesVerification() {
        when(userRepository.existsByEmailIgnoreCase("test@toeic.vn")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userProfileRepository.save(any(UserProfile.class))).thenAnswer(inv -> inv.getArgument(0));
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));
        when(emailVerificationTokenRepository.save(any(EmailVerificationToken.class)))
            .thenAnswer(inv -> inv.getArgument(0));

        AuthResponse response = authService.register(
            new RegisterRequest("Test@toeic.vn", "Secret123!", "Nguyen Van A", 800, "UPPER_INTERMEDIATE")
        );

        assertEquals("Bearer", response.tokenType());
        assertNotNull(response.accessToken());
        assertNotNull(response.refreshToken());
        assertEquals("test@toeic.vn", response.user().email());
        assertFalse(response.user().emailVerified());
        assertEquals(800, response.user().targetToeicScore());
        verify(userProfileRepository).save(any(UserProfile.class));
        verify(resendEmailService).sendVerificationEmail(
            eq("test@toeic.vn"),
            eq("Nguyen Van A"),
            anyString(),
            anyString()
        );
    }

    @Test
    void verifyEmailMarksUserVerifiedWhenCodeMatches() {
        UUID userId = UUID.randomUUID();
        User user = new User();
        user.setId(userId);
        user.setEmail("verify@toeic.vn");
        user.setRole(User.Role.LEARNER);
        user.setEnabled(true);
        user.setEmailVerified(false);

        UserProfile profile = new UserProfile();
        profile.setUserId(userId);

        EmailVerificationToken token = new EmailVerificationToken();
        token.setId(UUID.randomUUID());
        token.setUserId(userId);
        token.setCodeHash(jwtService.sha256Hex("123456"));
        token.setExpiresAt(Instant.now().plusSeconds(600));

        when(userRepository.findByEmailIgnoreCase("verify@toeic.vn")).thenReturn(Optional.of(user));
        when(userProfileRepository.findById(userId)).thenReturn(Optional.of(profile));
        when(emailVerificationTokenRepository.findTopByUserIdOrderByCreatedAtDesc(userId))
            .thenReturn(Optional.of(token));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserProfileResponse result = authService.verifyEmail("verify@toeic.vn", "123456");

        assertTrue(result.emailVerified());
        assertNotNull(token.getUsedAt());
    }

    @Test
    void registerRejectsDuplicateEmailWithConflict() {
        when(userRepository.existsByEmailIgnoreCase("dup@toeic.vn")).thenReturn(true);

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> authService.register(new RegisterRequest("dup@toeic.vn", "Secret123!", null, null, null))
        );
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void refreshRotatesTokenAndRevokesPrevious() {
        UUID userId = UUID.randomUUID();
        String rawOld = "old-refresh-token-value";
        RefreshToken stored = new RefreshToken();
        stored.setId(UUID.randomUUID());
        stored.setUserId(userId);
        stored.setTokenHash(jwtService.sha256Hex(rawOld));
        stored.setExpiresAt(Instant.now().plusSeconds(3600));

        User user = new User();
        user.setId(userId);
        user.setEmail("rot@toeic.vn");
        user.setPasswordHash(passwordEncoder.encode("Secret123!"));
        user.setRole(User.Role.LEARNER);
        user.setEnabled(true);

        UserProfile profile = new UserProfile();
        profile.setUserId(userId);

        when(refreshTokenRepository.findByTokenHash(jwtService.sha256Hex(rawOld))).thenReturn(Optional.of(stored));
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(userProfileRepository.findById(userId)).thenReturn(Optional.of(profile));
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthResponse rotated = authService.refresh(rawOld);

        assertNotNull(stored.getRevokedAt());
        assertNotEquals(rawOld, rotated.refreshToken());
        assertNotNull(rotated.accessToken());
    }

    @Test
    void loginRejectsWrongPassword() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("u@toeic.vn");
        user.setPasswordHash(passwordEncoder.encode("CorrectPass1!"));
        user.setEnabled(true);

        when(userRepository.findByEmailIgnoreCase("u@toeic.vn")).thenReturn(Optional.of(user));

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> authService.login(new LoginRequest("u@toeic.vn", "WrongPass!"))
        );
        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatusCode());
    }
}
