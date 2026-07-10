package com.aiplatform.controller;

import com.aiplatform.dto.auth.LoginRequest;
import com.aiplatform.dto.auth.RegisterRequest;
import com.aiplatform.dto.auth.UserResponse;
import com.aiplatform.security.CookieUtils;
import com.aiplatform.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final AuthService authService;
    private final CookieUtils cookieUtils;

    /**
     * POST /api/auth/register
     * Registers a new user, sets an HttpOnly JWT cookie, and returns user info.
     */
    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request) {
        String token = authService.register(request);
        UserResponse userResponse = authService.getCurrentUser(request.getEmail());

        ResponseCookie cookie = cookieUtils.createJwtCookie(token);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(userResponse);
    }

    /**
     * POST /api/auth/login
     * Authenticates user, sets an HttpOnly JWT cookie, and returns user info.
     */
    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(@Valid @RequestBody LoginRequest request) {
        String token = authService.login(request);
        UserResponse userResponse = authService.getCurrentUser(request.getEmail());

        ResponseCookie cookie = cookieUtils.createJwtCookie(token);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(userResponse);
    }

    /**
     * POST /api/auth/logout
     * Clears the JWT cookie.
     */
    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        ResponseCookie clearCookie = cookieUtils.clearJwtCookie();
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, clearCookie.toString())
                .body(Map.of("message", "Logged out successfully"));
    }

    /**
     * GET /api/auth/me
     * Returns the currently authenticated user's info.
     */
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
        UserResponse response = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(response);
    }
}
