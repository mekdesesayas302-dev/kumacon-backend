const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const multer = require('multer');
const path = require('path');

// Image Upload Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/uploads/'),
    filename: (req, file, cb) => cb(null, 'company-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage: storage });

// 1. GET (Fetch latest data)
router.get('/', async (req, res) => {
    try {
        // Fetch from 'company_about' table
        const [rows] = await db.query("SELECT * FROM company_about ORDER BY id DESC LIMIT 1");
        res.json(rows[0] || {}); 
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. POST (Update data)
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { title, subtitle, description } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : null;

        // Insert into 'company_about' table
        await db.query(
            "INSERT INTO company_about (title, subtitle, description, image) VALUES (?, ?, ?, ?)", 
            [title, subtitle, description, image]
        );
        
        res.json({ message: "Company Info updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;