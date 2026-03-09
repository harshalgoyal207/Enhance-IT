const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        console.log('Protect: Token decoded successfully. ID:', decoded.id);
        const UserModel = global.isMockDB ? req.models.User : User;
        req.user = await UserModel.findById(decoded.id);
        console.log('Protect: User found:', req.user ? req.user.email : 'null');

        if (!req.user) {
            console.log('Protect: User not found in DB for id:', decoded.id);
            return res.status(401).json({ success: false, error: 'User not found' });
        }

        next();
    } catch (err) {
        console.error('Protect Error:', err.message);
        return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
    }
};

module.exports = { protect };
