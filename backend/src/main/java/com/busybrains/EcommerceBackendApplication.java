package com.busybrains;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point for the BusyBrains E-Commerce Backend Application.
 * This application provides RESTful APIs for product management, user
 * authentication (JWT + OAuth2/Google SSO), and role-based access control.
 */
@SpringBootApplication
public class EcommerceBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(EcommerceBackendApplication.class, args);
    }
}
