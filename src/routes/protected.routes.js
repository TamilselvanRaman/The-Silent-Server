const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth.middleware');

router.get('/', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'This is a protected route',
        user: req.user,
        success_flag: `Access granted for ${req.user.email}`
    });
});

module.exports = router;
