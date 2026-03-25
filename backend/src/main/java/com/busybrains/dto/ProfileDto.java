package com.busybrains.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Data Transfer Objects for User Profile operations.
 */
public class ProfileDto {

    /**
     * Request payload for updating user profile.
     */
    @Data
    public static class UpdateProfileRequest {
        private String fullName;
        private String phoneNumber;
        private String profilePicture;
    }

    /**
     * Request payload for changing user password.
     */
    @Data
    public static class ChangePasswordRequest {
        @NotBlank(message = "Current password is required")
        private String currentPassword;

        @NotBlank(message = "New password is required")
        @Size(min = 6, message = "New password must be at least 6 characters")
        private String newPassword;
    }

    /**
     * Response payload with user profile information.
     */
    @Data
    public static class ProfileResponse {
        private Long id;
        private String username;
        private String email;
        private String fullName;
        private String phoneNumber;
        private String profilePicture;
        private String role;
        private String provider;
        private String createdAt;
    }
}
