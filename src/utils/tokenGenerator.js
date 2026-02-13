const crypto = require('crypto');

/**
 * Generates a secure random session ID.
 * @returns {string} Hexadecimal session ID
 */
const generateSessionId = () => {
    return crypto.randomBytes(16).toString('hex');
};

/**
 * Generates a 6-digit numeric OTP.
 * @returns {string} 6-digit OTP
 */
const generateOTP = () => {
    // In production, use crypto.randomInt for better security
    // return crypto.randomInt(100000, 999999).toString();
    return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = {
    generateSessionId,
    generateOTP
};
