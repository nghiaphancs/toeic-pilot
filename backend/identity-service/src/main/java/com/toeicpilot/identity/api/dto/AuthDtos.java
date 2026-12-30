package com.toeicpilot.identity.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public final class AuthDtos {

    private AuthDtos() {}

    public record RegisterRequest(
        @NotBlank @Email String email,
        @NotBlank @Size(min = 8, max = 128) String password,
        @Size(max = 255) String fullName,
        @Min(10) @Max(990) Integer targetToeicScore,
        @Size(max = 64) String currentLevel
    ) {}

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {}

    public record RefreshRequest(
        @NotBlank String refreshToken
    ) {}

    public record LogoutRequest(
        @NotBlank String refreshToken
    ) {}

    public record VerifyEmailRequest(
        @NotBlank @Email String email,
        @NotBlank @Pattern(regexp = "^[0-9]{6}$", message = "Verification code must be 6 digits") String code
    ) {}

    public record ResendVerificationRequest(
        @NotBlank @Email String email
    ) {}

    public record VerificationDispatchResponse(
        boolean sent,
        String message
    ) {}

    public record UpdateProfileRequest(
        @Size(max = 255) String fullName,
        @Min(10) @Max(990) Integer targetToeicScore,
        @Size(max = 64) String currentLevel
    ) {}

    public record ChangePasswordRequest(
        @NotBlank String currentPassword,
        @NotBlank @Size(min = 8, max = 128) String newPassword
    ) {}

    public record UserProfileResponse(
        UUID id,
        String email,
        String role,
        boolean enabled,
        boolean emailVerified,
        String fullName,
        Integer targetToeicScore,
        String currentLevel
    ) {}

    public record AuthResponse(
        String tokenType,
        String accessToken,
        String refreshToken,
        long expiresIn,
        UserProfileResponse user
    ) {}
}
