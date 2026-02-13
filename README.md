# Node.js Express Authentication System (Corporate Architecture)

A secure, enterprise-grade authentication system implementing login with OTP, session cookies, and JWT issuance, refactored into a scalable Layered Architecture.

## Architecture

The project follows a **Service-Controller-Route** pattern to separate concerns and improve maintainability.

```
src/
├── config/           # Configuration management
├── controllers/      # Request handlers (Input/Output)
├── services/         # Business logic (Pure JS, no Express dependencies)
├── routes/           # Route definitions
├── middleware/       # Express middleware (Auth, Logging, Error)
├── utils/            # Shared utilities
├── database/         # Data access layer (Mock)
├── app.js            # App setup
└── server.js         # Entry point
```

## Features

- **Login**: Email/Password validation using a mock database.
- **OTP Verification**: Simulated OTP generation and verification.
- **Session Management**: HttpOnly, SameSite=Strict cookies for session security.
- **JWT Issuance**: Secure exchange of verified session cookies for JWT access tokens.
- **Protected Routes**: Middleware to verify JWTs and protect endpoints.
- **Security**: Implements best practices like HttpOnly cookies and environment variable configuration.

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Configuration**:
    - The application uses `dotenv` for configuration. You can create a `.env` file (optional, defaults provided).

## Usage

### 1. Start the Server
```bash
node src/server.js
```

### 2. Test the Flow

You can use `curl` or Postman to test the API.

**Step 1: Login**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com", "password":"password123"}'
```
*Response will contain a `loginSessionId`. Check the server console for the OTP.*

**Step 2: Verify OTP**
Replace `<sessionId>` with the ID from Step 1 and `<otp>` with the code from the console.
```bash
curl -X POST http://localhost:3000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"loginSessionId":"<sessionId>", "otp":"<otp>"}' \
  -c cookies.txt
```
*Saves the session cookie to `cookies.txt`.*

**Step 3: Get Token**
```bash
curl -X POST http://localhost:3000/auth/token \
  -b cookies.txt
```
*Response will contain an `access_token`.*

**Step 4: Access Protected Route**
Replace `<token>` with the `access_token` from Step 3.
```bash
curl http://localhost:3000/protected \
  -H "Authorization: Bearer <token>"
```

## api Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Validate credentials, start session, generate OTP. |
| POST | `/auth/verify-otp` | Verify OTP, set session cookie. |
| POST | `/auth/token` | Exchange session cookie for JWT. |
| GET | `/protected` | Access protected resource (requires Bearer token). |
