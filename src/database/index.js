/**
 * Mock User Database
 * In a real application, this would be a connection to a SQL or NoSQL database.
 */
const users = [
    {
        id: 1,
        email: "user@example.com",
        password: "password123", // In production, never store plain text passwords!
        name: "Test User"
    }
];

/**
 * In-memory Session Store
 * Maps sessionId -> { email, otp, verified, createdAt }
 */
const sessions = {};

module.exports = {
    users,
    sessions
};
