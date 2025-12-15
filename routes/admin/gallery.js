const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const multer = require('multer');
const path = require('path');

// Configure Image Upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/uploads/'),
    filename: (req, file, cb) => cb(null, 'gallery-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage: storage });

// 1. GET ALL IMAGES
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM gallery ORDER BY id DESC");
        res.json(rows);
    } catch (err) {
        console.error("Database Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 2. UPLOAD NEW IMAGE
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { title, category } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : null;

        if (!image) return res.status(400).json({ error: "Image is required" });

        await db.query(
            "INSERT INTO gallery (title, category, image) VALUES (?, ?, ?)",
            [title, category, image]
        );
        res.json({ message: "Image added successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// 3. DELETE IMAGE
router.delete('/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM gallery WHERE id = ?", [req.params.id]);
        res.json({ message: "Image deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;