package com.toeicpilot.identity.api;

import com.toeicpilot.identity.api.dto.AuthDtos.ChangePasswordRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.UpdateProfileRequest;
import com.toeicpilot.identity.api.dto.AuthDtos.UserProfileResponse;
import com.toeicpilot.identity.service.AuthService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final AuthService authService;

    public UserController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getMe(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(authService.getProfile(UUID.fromString(jwt.getSubject())));
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileResponse> updateMe(
        @AuthenticationPrincipal Jwt jwt,
        @Valid @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(authService.updateProfile(UUID.fromString(jwt.getSubject()), request));
    }

    @PutMapping("/me/password")
    public ResponseEntity<Void> changePassword(
        @AuthenticationPrincipal Jwt jwt,
        @Valid @RequestBody ChangePasswordRequest request
    ) {
        authService.changePassword(UUID.fromString(jwt.getSubject()), request);
        return ResponseEntity.noContent().build();
    }
}

