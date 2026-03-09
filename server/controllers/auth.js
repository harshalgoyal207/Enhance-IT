const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
        expiresIn: process.env.JWT_EXPIRE || '30d',
    });
};

const formatUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar || null,
});

// ─── Register ─────────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
    try {
        console.log('Registering user:', req.body.email);
        const UserModel = global.isMockDB ? req.models.User : User;
        const { name, email, password } = req.body;
        console.log('Using Model:', global.isMockDB ? 'Mock' : 'Real');

        let user = await UserModel.findOne({ email });
        if (user) {
            console.log('User already exists');
            return res.status(400).json({ success: false, error: 'Email already exists' });
        }

        console.log('Hashing password...');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        console.log('Creating user in DB...');
        user = await UserModel.create({ name, email, password: hashedPassword });

        console.log('Signing token for ID:', user._id);
        const token = signToken(user._id);

        console.log('Registration successful');
        res.status(201).json({ success: true, token, user: formatUser(user) });
    } catch (error) {
        console.error('Registration Error Details:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// ─── Login ────────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
    try {
        const UserModel = global.isMockDB ? req.models.User : User;
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ success: false, error: 'Please provide email and password' });

        const user = await UserModel.findOne({ email });
        if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });

        if (!user.password) {
            return res.status(401).json({ success: false, error: 'This account uses Google sign-in. Please use the Google button.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid credentials' });

        const token = signToken(user._id);
        res.status(200).json({ success: true, token, user: formatUser(user) });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

exports.getMe = async (req, res) => {
    try {
        const UserModel = global.isMockDB ? req.models.User : User;
        let user = await UserModel.findById(req.user.id);

        // MockDB doesn't fully support mongoose chaining, so we do it conditionally
        if (!global.isMockDB && user) {
            user = await UserModel.findById(req.user.id).select('-password');
        } else if (user) {
            // Remove password manually since select() might not work in mock
            delete user.password;
        }

        res.status(200).json({ success: true, user });
    } catch (error) {
        console.error("GetMe Error:", error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// ─── Google access_token flow ─────────────────────────────────────────────────
// Client sends the credential (ID Token) from Google.
// We verify it using OAuth2Client and find-or-create the user.
exports.googleTokenAuth = async (req, res) => {
    try {
        const UserModel = global.isMockDB ? req.models.User : User;
        const { credential } = req.body;

        if (!credential && !global.isMockDB) {
            return res.status(400).json({ success: false, error: 'Google credential missing' });
        }

        let googleId, email, name, avatar;

        if (global.isMockDB) {
            ({ googleId, email, name, avatar } = req.body);
            if (!googleId || !email) {
                googleId = 'mock_google_id';
                email = 'mock@google.com';
                name = 'Mock Google User';
            }
        } else {
            if (req.body.credential) {
                // ID Token Flow
                const ticket = await googleClient.verifyIdToken({
                    idToken: req.body.credential,
                    audience: process.env.GOOGLE_CLIENT_ID,
                });
                const payload = ticket.getPayload();
                googleId = payload['sub'];
                email = payload['email'];
                name = payload['name'];
                avatar = payload['picture'];
            } else if (req.body.access_token) {
                // Access Token Flow (for custom buttons)
                const res = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo`, {
                    headers: { Authorization: `Bearer ${req.body.access_token}` },
                });
                if (!res.ok) throw new Error('Failed to verify access_token');
                const profile = await res.json();
                googleId = profile.sub;
                email = profile.email;
                name = profile.name;
                avatar = profile.picture;
            } else {
                return res.status(400).json({ success: false, error: 'Google token missing' });
            }
        }

        let user = await UserModel.findOne({ $or: [{ googleId }, { email }] });

        if (user) {
            if (!user.googleId) user.googleId = googleId;
            if (!user.avatar && avatar) user.avatar = avatar;
            await user.save();
        } else {
            user = await UserModel.create({ name, email, googleId, avatar: avatar || null, password: null });
        }

        const token = signToken(user._id);
        res.status(200).json({ success: true, token, user: formatUser(user) });
    } catch (error) {
        console.error('Google token auth error:', error);
        res.status(401).json({ success: false, error: 'Google authentication failed' });
    }
};
