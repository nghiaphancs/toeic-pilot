package com.toeicpilot.identity.service;

import com.toeicpilot.identity.api.dto.AuthDtos.AuthResponse;
import com.toeicpilot.identity.api.dto.AuthDtos.ChangePasswordRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.LoginRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.RegisterRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.UpdateProfileRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.UserProfileResponse;
import com.toeicpilot.identity.api.dto.AuthDtos.VerificationDispatchResponse;
import com.toeicpilot.identity.domain.EmailVerificationToken;
import com.toeicpilot.identity.domain.RefreshToken;
import com.toeicpilot.identity.domain.User;
import com.toeicpilot.identity.domain.UserProfile;
import com.toeicpilot.identity.repository.EmailVerificationTokenRepository;
import com.toeicpilot.identity.repository.RefreshTokenRepository;
import com.toeicpilot.identity.repository.UserProfileRepository;
import com.toeicpilot.identity.repository.UserRepository;
import com.toeicpilot.identity.security.JwtService;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private static final Duration VERIFICATION_TTL = Duration.ofMinutes(15);
    private static final Duration RESEND_COOLDOWN = Duration.ofSeconds(60);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final ResendEmailService resendEmailService;

    public AuthService(
        UserRepository userRepository,
        UserProfileRepository userProfileRepository,
        RefreshTokenRepository refreshTokenRepository,
        EmailVerificationTokenRepository emailVerificationTokenRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        ResendEmailService resendEmailService
    ) {
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.resendEmailService = resendEmailService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(User.Role.LEARNER);
        user.setEnabled(true);
        user.setEmailVerified(false);
        user = userRepository.save(user);

        UserProfile profile = new UserProfile();
        profile.setUserId(user.getId());
        profile.setFullName(req.fullName() != null ? req.fullName().trim() : null);
        profile.setTargetToeicScore(req.targetToeicScore() != null ? req.targetToeicScore() : 650);
        profile.setCurrentLevel(req.currentLevel() != null && !req.currentLevel().isBlank()
            ? req.currentLevel().trim().toUpperCase()
            : "INTERMEDIATE");
        profile = userProfileRepository.save(profile);

        // Create OTP and send verification email via Resend (non-blocking for sign-up)
        dispatchVerificationCode(user, profile.getFullName());

        return issueTokens(user, profile);
    }

    @Transactional
    public UserProfileResponse verifyEmail(String email, String code) {
        User user = userRepository.findByEmailIgnoreCase(email.trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        UUID userId = user.getId();

        UserProfile profile = userProfileRepository.findById(userId)
            .orElseGet(() -> createDefaultProfile(userId));

        if (user.isEmailVerified()) {
            return toUserProfileResponse(user, profile);
        }

        EmailVerificationToken token = emailVerificationTokenRepository
            .findTopByUserIdOrderByCreatedAtDesc(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No verification code found"));

        if (token.isUsed()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Verification code already used");
        }
        if (token.isExpired()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Verification code expired");
        }

        String submittedHash = jwtService.sha256Hex(code.trim());
        if (!submittedHash.equals(token.getCodeHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid verification code");
        }

        token.setUsedAt(Instant.now());
        emailVerificationTokenRepository.save(token);

        user.setEmailVerified(true);
        user = userRepository.save(user);
        return toUserProfileResponse(user, profile);
    }

    @Transactional
    public VerificationDispatchResponse resendVerification(String email) {
        User user = userRepository.findByEmailIgnoreCase(email.trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (user.isEmailVerified()) {
            return new VerificationDispatchResponse(false, "Email is already verified");
        }

        emailVerificationTokenRepository.findTopByUserIdOrderByCreatedAtDesc(user.getId())
            .ifPresent(latest -> {
                if (latest.getCreatedAt() != null
                    && Instant.now().isBefore(latest.getCreatedAt().plus(RESEND_COOLDOWN))) {
                    throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Please wait 60 seconds before requesting another verification code"
                    );
                }
            });

        UserProfile profile = userProfileRepository.findById(user.getId())
            .orElseGet(() -> createDefaultProfile(user.getId()));

        boolean sent = dispatchVerificationCode(user, profile.getFullName());
        if (sent) {
            return new VerificationDispatchResponse(true, "Verification email sent via Resend");
        }
        return new VerificationDispatchResponse(
            false,
            "Verification code generated, but RESEND_API_KEY is not configured on the server"
        );
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!user.isEnabled()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is disabled");
        }
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        UserProfile profile = userProfileRepository.findById(user.getId())
            .orElseGet(() -> createDefaultProfile(user.getId()));

        return issueTokens(user, profile);
    }

    @Transactional
    public AuthResponse refresh(String rawRefreshToken) {
        String hash = jwtService.sha256Hex(rawRefreshToken);
        RefreshToken existing = refreshTokenRepository.findByTokenHash(hash)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        if (existing.isRevoked() || existing.isExpired()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token expired or revoked");
        }

        User user = userRepository.findById(existing.getUserId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        if (!user.isEnabled()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is disabled");
        }

        // Rotate: revoke old refresh token before issuing a new pair
        existing.setRevokedAt(Instant.now());
        refreshTokenRepository.save(existing);

        UserProfile profile = userProfileRepository.findById(user.getId())
            .orElseGet(() -> createDefaultProfile(user.getId()));

        return issueTokens(user, profile);
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        String hash = jwtService.sha256Hex(rawRefreshToken);
        refreshTokenRepository.findByTokenHash(hash).ifPresent(token -> {
            if (!token.isRevoked()) {
                token.setRevokedAt(Instant.now());
                refreshTokenRepository.save(token);
            }
        });
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(UUID userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        UserProfile profile = userProfileRepository.findById(userId)
            .orElseGet(() -> {
                UserProfile p = new UserProfile();
                p.setUserId(userId);
                return p;
            });
        return toUserProfileResponse(user, profile);
    }

    @Transactional
    public UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        UserProfile profile = userProfileRepository.findById(userId)
            .orElseGet(() -> createDefaultProfile(userId));

        if (req.fullName() != null) {
            profile.setFullName(req.fullName().trim());
        }
        if (req.targetToeicScore() != null) {
            profile.setTargetToeicScore(req.targetToeicScore());
        }
        if (req.currentLevel() != null && !req.currentLevel().isBlank()) {
            profile.setCurrentLevel(req.currentLevel().trim().toUpperCase());
        }
        profile = userProfileRepository.save(profile);
        return toUserProfileResponse(user, profile);
    }

    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest req) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        refreshTokenRepository.revokeAllActiveByUserId(userId, Instant.now());
    }

    private boolean dispatchVerificationCode(User user, String fullName) {
        String code = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        EmailVerificationToken token = new EmailVerificationToken();
        token.setId(UUID.randomUUID());
        token.setUserId(user.getId());
        token.setCodeHash(jwtService.sha256Hex(code));
        token.setExpiresAt(Instant.now().plus(VERIFICATION_TTL));
        token.setCreatedAt(Instant.now());
        emailVerificationTokenRepository.save(token);

        String idempotencyKey = "verify-" + user.getId() + "-" + token.getId();
        return resendEmailService.sendVerificationEmail(user.getEmail(), fullName, code, idempotencyKey);
    }

    private UserProfile createDefaultProfile(UUID userId) {
        UserProfile profile = new UserProfile();
        profile.setUserId(userId);
        profile.setTargetToeicScore(650);
        profile.setCurrentLevel("INTERMEDIATE");
        return userProfileRepository.save(profile);
    }

    private AuthResponse issueTokens(User user, UserProfile profile) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefreshToken = jwtService.generateOpaqueRefreshToken();

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setId(UUID.randomUUID());
        refreshToken.setUserId(user.getId());
        refreshToken.setTokenHash(jwtService.sha256Hex(rawRefreshToken));
        refreshToken.setExpiresAt(Instant.now().plusSeconds(jwtService.getRefreshTokenTtlSeconds()));
        refreshTokenRepository.save(refreshToken);

        return new AuthResponse(
            "Bearer",
            accessToken,
            rawRefreshToken,
            jwtService.getAccessTokenTtlSeconds(),
            toUserProfileResponse(user, profile)
        );
    }

    private UserProfileResponse toUserProfileResponse(User user, UserProfile profile) {
        return new UserProfileResponse(
            user.getId(),
            user.getEmail(),
            user.getRole().name(),
            user.isEnabled(),
            user.isEmailVerified(),
            profile.getFullName(),
            profile.getTargetToeicScore(),
            profile.getCurrentLevel()
        );
    }
}
