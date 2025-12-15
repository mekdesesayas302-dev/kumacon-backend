const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const token = req.header('Authorization');

    if (!token) {
        return res.status(401).json({ error: "Access Denied. No token provided." });
    }

    try {
        // Remove "Bearer " prefix if present
        const tokenString = token.startsWith("Bearer ") ? token.slice(7, token.length) : token;
        
        // Verify using the secret key (Must match auth.js)
        const verified = jwt.verify(tokenString, process.env.JWT_SECRET || 'secretkey');
        req.user = verified;
        
        next(); 
    } catch (err) {
        console.error("JWT Verification Error:", err.message); 
        res.status(400).json({ error: "Invalid Token" });
    }
};

module.exports = verifyToken;