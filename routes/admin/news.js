const express = require('express');
const router = express.Router();
const db = require('../../config/db'); 
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ==========================================
// ✅ FIX: SAVE TO 'public/uploads'
// ==========================================
// Use process.cwd() to find the project root, then go to public/uploads
const uploadDir = path.join(process.cwd(), 'public', 'uploads');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Clean filename: remove spaces, lowercase
        const cleanName = file.originalname.replace(/\s+/g, '-').toLowerCase();
        cb(null, 'news-' + Date.now() + '-' + cleanName);
    }
});
const upload = multer({ storage: storage });

// ==========================================
// GET ALL NEWS
// ==========================================
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM news ORDER BY date DESC");
        res.json(rows);
    } catch (err) {
        console.error("Database Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// GET SINGLE NEWS
// ==========================================
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM news WHERE id = ?", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: "News not found" });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// POST (CREATE) NEWS
// ==========================================
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { title, category, date, excerpt, content } = req.body;
        
        // ✅ FIX: Ensure URL starts with /uploads/
        const image_url = req.file ? `/uploads/${req.file.filename}` : null;

        await db.query(
            "INSERT INTO news (title, category, date, excerpt, content, image_url) VALUES (?, ?, ?, ?, ?, ?)",
            [title, category || 'General', date, excerpt || '', content, image_url]
        );
        
        res.json({ message: "News added successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// PUT (UPDATE) NEWS
// ==========================================
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
        const { title, category, date, excerpt, content } = req.body;
        const { id } = req.params;

        if (req.file) {
            // ✅ FIX: Standardize URL path
            const image_url = `/uploads/${req.file.filename}`;
            const sql = "UPDATE news SET title=?, category=?, date=?, excerpt=?, content=?, image_url=? WHERE id=?";
            await db.query(sql, [title, category, date, excerpt, content, image_url, id]);
        } else {
            // No new image -> Update text only
            const sql = "UPDATE news SET title=?, category=?, date=?, excerpt=?, content=? WHERE id=?";
            await db.query(sql, [title, category, date, excerpt, content, id]);
        }

        res.json({ message: "News updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// DELETE NEWS
// ==========================================
router.delete('/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM news WHERE id = ?", [req.params.id]);
        res.json({ message: "News deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;