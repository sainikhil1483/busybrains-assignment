package com.busybrains.controller;

import com.busybrains.dto.AuthDto;
import com.busybrains.dto.ProfileDto;
import com.busybrains.entity.User;
import com.busybrains.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for user profile management.
 *
 * Endpoints:
 * - GET  /api/profile           → Get current user profile
 * - PUT  /api/profile           → Update profile info
 * - PUT  /api/profile/password  → Change password
 */
@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /**
     * Returns the profile of the currently authenticated user.
     */
    @GetMapping
    public ResponseEntity<?> getProfile() {
        User user = getCurrentUser();
        return ResponseEntity.ok(buildProfileResponse(user));
    }

    /**
     * Updates the current user's profile information.
     */
    @PutMapping
    public ResponseEntity<?> updateProfile(
            @Valid @RequestBody ProfileDto.UpdateProfileRequest request) {
        User user = getCurrentUser();

        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getPhoneNumber() != null) user.setPhoneNumber(request.getPhoneNumber());
        if (request.getProfilePicture() != null) user.setProfilePicture(request.getProfilePicture());

        userRepository.save(user);
        return ResponseEntity.ok(buildProfileResponse(user));
    }

    /**
     * Changes the current user's password.
     * OAuth2 users (no local password) cannot use this endpoint.
     */
    @PutMapping("/password")
    public ResponseEntity<?> changePassword(
            @Valid @RequestBody ProfileDto.ChangePasswordRequest request) {
        User user = getCurrentUser();

        // OAuth2 users don't have a local password
        if (user.getPassword() == null) {
            return ResponseEntity.badRequest()
                    .body(new AuthDto.MessageResponse(
                            "Cannot change password for OAuth2 accounts"));
        }

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            return ResponseEntity.badRequest()
                    .body(new AuthDto.MessageResponse("Current password is incorrect"));
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return ResponseEntity.ok(
                new AuthDto.MessageResponse("Password changed successfully"));
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private ProfileDto.ProfileResponse buildProfileResponse(User user) {
        ProfileDto.ProfileResponse response = new ProfileDto.ProfileResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setProfilePicture(user.getProfilePicture());
        response.setRole(user.getRole().name());
        response.setProvider(user.getProvider());
        response.setCreatedAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null);
        return response;
    }
}
