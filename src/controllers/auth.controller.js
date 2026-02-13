const authService = require('../services/auth.service');
const config = require('../config');

class AuthController {

    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const result = await authService.loginUser(email, password);
            
            res.status(200).json({
                success: true,
                message: 'OTP sent to console',
                data: result
            });
        } catch (error) {
            next(error);
        }
    }

    async verifyOtp(req, res, next) {
        try {
            const { loginSessionId, otp } = req.body;
            await authService.verifyOtp(loginSessionId, otp);

            // Set HttpOnly Cookie
            res.cookie(config.cookieName, loginSessionId, {
                httpOnly: true,
                sameSite: 'Strict',
                secure: config.isProduction, // Set based on env
                maxAge: 15 * 60 * 1000 // 15 minutes
            });

            res.status(200).json({
                success: true,
                message: 'OTP verified successfully'
            });
        } catch (error) {
            next(error);
        }
    }

    async getToken(req, res, next) {
        try {
            console.log('CookiesConfig:', config.cookieName);
            console.log('ReqCookies:', req.cookies);
            const sessionId = req.cookies[config.cookieName];
            console.log('SessionId from cookie:', sessionId);
            const accessToken = await authService.generateTokens(sessionId);

            res.status(200).json({
                success: true,
                access_token: accessToken
            });
        } catch (error) {
            console.error('GetToken Error:', error);
            next(error);
        }
    }
}

module.exports = new AuthController();
