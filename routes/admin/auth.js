const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const multer = require('multer');
const path = require('path');
// ✅ 1. ADD THIS IMPORT
const jwt = require('jsonwebtoken'); 

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/uploads/'),
    filename: (req, file, cb) => cb(null, 'admin-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage: storage });

// LOGIN ROUTE
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
        
        if (users.length === 0) return res.status(401).json({ error: "Invalid email or password" });

        const user = users[0];
        if (password !== user.password) return res.status(401).json({ error: "Invalid email or password" });

        // ✅ 2. GENERATE THE TOKEN
        const token = jwt.sign(
            { id: user.id, email: user.email },
            'secretkey', // You can change 'secretkey' to something harder to guess
            { expiresIn: '1d' }
        );

        // ✅ 3. SEND THE TOKEN IN THE RESPONSE
        res.json({
            message: "Login successful",
            token: token, // <--- THIS IS CRITICAL
            user: {
                id: user.id,
                email: user.email,
                avatar: user.avatar 
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

// Update Avatar Route
router.post('/update-avatar', upload.single('avatar'), async (req, res) => {
    try {
        const { userId } = req.body;
        const avatarPath = req.file ? `/uploads/${req.file.filename}` : null;
        if (!avatarPath) return res.status(400).json({ error: "No image uploaded" });

        await db.query("UPDATE users SET avatar = ? WHERE id = ?", [avatarPath, userId]);
        res.json({ message: "Avatar updated", avatar: avatarPath });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;