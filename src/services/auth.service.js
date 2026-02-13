const { users, sessions } = require('../database');
const { generateSessionId, generateOTP } = require('../utils/tokenGenerator');
const config = require('../config');
const jwt = require('jsonwebtoken');

class AuthService {
    
    /**
     * Authenticate user and generate OTP session
     * @param {string} email 
     * @param {string} password 
     * @returns {object} Session ID
     */
    async loginUser(email, password) {
        // 1. Validate credentials
        const user = users.find(u => u.email === email && u.password === password);
        if (!user) {
            const error = new Error('Invalid email or password');
            error.statusCode = 401;
            throw error;
        }

        // 2. Generate Session ID and OTP
        const sessionId = generateSessionId();
        const otp = generateOTP();

        // 3. Store session
        sessions[sessionId] = {
            email: user.email,
            otp: otp,
            verified: false,
            createdAt: Date.now()
        };

        // 4. Log OTP (Simulating SMS/Email service)
        console.log(`[OTP] For session ${sessionId}: ${otp}`);

        return { loginSessionId: sessionId };
    }

    /**
     * Verify OTP and mark session as verified
     * @param {string} sessionId 
     * @param {string} otp 
     * @returns {boolean}
     */
    async verifyOtp(sessionId, otp) {
        const session = sessions[sessionId];
        if (!session) {
            const error = new Error('Invalid or expired session ID');
            error.statusCode = 400;
            throw error;
        }

        if (session.otp !== otp) {
            const error = new Error('Invalid OTP');
            error.statusCode = 400;
            throw error;
        }

        session.verified = true;
        return true;
    }

    /**
     * Exchange session cookie for JWT
     * @param {string} sessionId 
     * @returns {string} JWT Access Token
     */
    async generateTokens(sessionId) {
        if (!sessionId) {
            const error = new Error('No session cookie found');
            error.statusCode = 401;
            throw error;
        }

        const session = sessions[sessionId];
        if (!session) {
            const error = new Error('Invalid session');
            error.statusCode = 401;
            throw error;
        }

        if (!session.verified) {
            const error = new Error('Session not verified via OTP');
            error.statusCode = 403;
            throw error;
        }

        const payload = {
            email: session.email,
            sessionId: sessionId
        };

        return jwt.sign(payload, config.jwtSecret, { expiresIn: '1h' });
    }
}

module.exports = new AuthService();
