# ⚡ BusyBrains E-Commerce Application

A full-stack e-commerce web application built with **React** (frontend) and **Spring Boot** (backend), featuring JWT authentication, Google OAuth2 SSO, and Role-Based Access Control (RBAC).

---

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [API Documentation](#api-documentation)
- [SSO Configuration](#sso-configuration)
- [Predefined Users](#predefined-users)
- [Screenshots](#screenshots)

---

## ✨ Features

- **User Authentication** – JWT-based login & registration
- **Google SSO** – OAuth2 / OpenID Connect via Google
- **Role-Based Access Control (RBAC)**
  - `ADMIN` – Full CRUD on products
  - `USER` – View-only access to products
- **Product Catalog** – Search, filter by category, paginated grid
- **User Profile Management** – Edit profile, change password
- **Responsive UI** – Works on desktop and mobile

---

## 🛠 Tech Stack

| Layer      | Technology                                   |
|------------|----------------------------------------------|
| Frontend   | React 18, React Router v6, Axios             |
| Backend    | Spring Boot 3.2, Spring Security, Spring JPA |
| Auth       | JWT (jjwt), OAuth2 (Google)                  |
| Database   | H2 (dev) / MySQL (prod)                      |
| Styling    | Custom CSS with CSS variables                |

---

## 📁 Project Structure

```
busybrains-project/
├── backend/
│   ├── src/main/java/com/busybrains/
│   │   ├── config/          # SecurityConfig, DataInitializer
│   │   ├── controller/      # AuthController, ProductController, ProfileController
│   │   ├── dto/             # AuthDto, ProductDto, ProfileDto
│   │   ├── entity/          # User, Product
│   │   ├── repository/      # UserRepository, ProductRepository
│   │   └── security/        # JwtUtils, AuthTokenFilter, OAuth2SuccessHandler
│   └── src/main/resources/
│       └── application.properties
│
└── frontend/
    └── src/
        ├── components/      # Navbar, ProductCard, ProductModal, ProtectedRoute
        ├── context/         # AuthContext (global auth state)
        ├── pages/           # Login, Register, Dashboard, Profile, OAuth2Redirect
        ├── services/        # api.js (Axios instance + all API calls)
        └── styles/          # global.css
```

---

## 🚀 Setup & Installation

### Prerequisites
- Java 17+
- Node.js 18+
- Maven 3.8+
- MySQL (optional, H2 used by default)

---

### Backend Setup

```bash
cd backend

# Run with H2 in-memory database (no extra setup needed)
mvn spring-boot:run
```

The backend starts on **http://localhost:8080**

**H2 Console** (dev only): http://localhost:8080/h2-console
- JDBC URL: `jdbc:h2:mem:ecommercedb`
- Username: `sa` | Password: *(empty)*

#### Switch to MySQL (Production)

1. Create database:
```sql
CREATE DATABASE ecommerce_db;
```

2. In `application.properties`, comment out H2 config and uncomment MySQL:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ecommerce_db?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=your_password
spring.jpa.database-platform=org.hibernate.dialect.MySQLDialect
spring.jpa.hibernate.ddl-auto=update
```

---

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend starts on **http://localhost:3000**

---

## 📡 API Documentation

### Authentication

| Method | Endpoint            | Access  | Description          |
|--------|---------------------|---------|----------------------|
| POST   | `/api/auth/login`   | Public  | Login, returns JWT   |
| POST   | `/api/auth/register`| Public  | Register new user    |

**Login Request:**
```json
{
  "username": "admin",
  "password": "Admin@123"
}
```

**Login Response:**
```json
{
  "token": "eyJhbGci...",
  "type": "Bearer",
  "id": 1,
  "username": "admin",
  "email": "admin@busybrains.com",
  "role": "ROLE_ADMIN"
}
```

---

### Products

| Method | Endpoint               | Access       | Description        |
|--------|------------------------|--------------|--------------------|
| GET    | `/api/products`        | Public       | Get all products   |
| GET    | `/api/products/{id}`   | Public       | Get product by ID  |
| GET    | `/api/products/categories` | Public   | Get categories     |
| POST   | `/api/products`        | Admin only   | Create product     |
| PUT    | `/api/products/{id}`   | Admin only   | Update product     |
| DELETE | `/api/products/{id}`   | Admin only   | Delete product     |

**Create Product (Admin):**
```json
{
  "name": "iPhone 15 Pro",
  "description": "Latest Apple flagship",
  "price": 134900,
  "category": "Electronics",
  "imageUrl": "https://...",
  "stock": 50
}
```

---

### Profile

| Method | Endpoint                  | Access        | Description          |
|--------|---------------------------|---------------|----------------------|
| GET    | `/api/profile`            | Authenticated | Get own profile      |
| PUT    | `/api/profile`            | Authenticated | Update profile       |
| PUT    | `/api/profile/password`   | Authenticated | Change password      |

All protected endpoints require:
```
Authorization: Bearer <jwt_token>
```

---

## 🔐 SSO Configuration

### Google OAuth2 Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project → **APIs & Services** → **Credentials**
3. Create **OAuth 2.0 Client ID** (Web Application)
4. Add Authorized redirect URI:
   ```
   http://localhost:8080/login/oauth2/code/google
   ```
5. Copy Client ID and Client Secret
6. Update `application.properties`:
   ```properties
   spring.security.oauth2.client.registration.google.client-id=YOUR_CLIENT_ID
   spring.security.oauth2.client.registration.google.client-secret=YOUR_CLIENT_SECRET
   ```

---

## 👤 Predefined Users

| Username | Password   | Role       | Capabilities                     |
|----------|------------|------------|----------------------------------|
| `admin`  | `Admin@123`| ROLE_ADMIN | Create, Edit, Delete products    |
| `user`   | `User@123` | ROLE_USER  | View products only               |

> Passwords are hashed with **BCrypt** — never stored in plain text.

---

## 🧪 Testing with Postman

1. Import the base URL: `http://localhost:8080`
2. Login → copy the `token` from the response
3. For protected requests, add header:
   ```
   Authorization: Bearer <token>
   ```
4. Test product CRUD with admin token
5. Verify that USER token cannot POST/PUT/DELETE products (403 response)

---

## 🔒 Security Highlights

- BCrypt password hashing
- Stateless JWT authentication (no sessions)
- Role annotations: `@PreAuthorize("hasRole('ADMIN')")`
- CORS configured for `http://localhost:3000`
- Input validation on all request bodies
- Soft-delete for products (maintains data integrity)

---

## 📝 Git Submission

```bash
git init
git add .
git commit -m "Initial commit: BusyBrains full-stack e-commerce app"
git remote add origin https://github.com/YOUR_USERNAME/busybrains-assignment.git
git push -u origin main
```

Make the repository **private** and share access with the evaluator.
