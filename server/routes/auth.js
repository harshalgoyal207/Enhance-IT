const express = require('express');
const { register, login, getMe, googleTokenAuth } = require('../controllers/auth');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google-token', googleTokenAuth); // Google OAuth (access_token + userinfo flow)
router.get('/me', protect, getMe);             // Session restore on app load

module.exports = router;
