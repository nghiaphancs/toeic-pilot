package com.toeicpilot.identity.api;

import com.toeicpilot.identity.api.dto.AuthDtos.AuthResponse;
import com.toeicpilot.identity.api.dto.AuthDtos.LoginRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.LogoutRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.RefreshRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.RegisterRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.ResendVerificationRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.UserProfileResponse;
import com.toeicpilot.identity.api.dto.AuthDtos.VerificationDispatchResponse;
import com.toeicpilot.identity.api.dto.AuthDtos.VerifyEmailRequest;
import com.toeicpilot.identity.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody RefreshRequest request) {
        return ResponseEntity.ok(authService.refresh(request.refreshToken()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@Valid @RequestBody LogoutRequest request) {
        authService.logout(request.refreshToken());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/verify-email")
    public ResponseEntity<UserProfileResponse> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        return ResponseEntity.ok(authService.verifyEmail(request.email(), request.code()));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<VerificationDispatchResponse> resendVerification(
        @Valid @RequestBody ResendVerificationRequest request
    ) {
        return ResponseEntity.ok(authService.resendVerification(request.email()));
    }
}
