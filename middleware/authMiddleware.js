const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/secrets');

const verifyToken = (req, res, next) => {
    const authHeader = req.header('Authorization');

    if (!authHeader) {
        return res.status(401).json({ error: 'Access Denied. No token provided.' });
    }

    try {
        // ✅ FIX: Remove "Bearer " AND remove any quotes if stored as JSON string
        const token = authHeader.replace("Bearer ", "").replace(/"/g, "").trim();

        const verified = jwt.verify(token, JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        console.error("Token Error:", err.message);
        res.status(400).json({ error: 'Invalid Token. Please logout and login again.' });
    }
};

module.exports = verifyToken;