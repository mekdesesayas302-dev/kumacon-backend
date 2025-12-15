const express = require('express');
const router = express.Router();
const db = require('../../config/db'); 
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ==========================================
// ✅ FIX: USE ABSOLUTE PATH TO 'public/uploads'
// ==========================================
// This ensures images go to the exact folder your server is watching.
const uploadDir = path.join(process.cwd(), 'public', 'uploads');

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Clean filename (remove spaces)
        const cleanName = file.originalname.replace(/\s+/g, '-').toLowerCase();
        cb(null, 'service-' + Date.now() + '-' + cleanName);
    }
});
const upload = multer({ storage: storage });

// ==========================================
// GET ALL SERVICES
// ==========================================
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM services ORDER BY created_at DESC");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// POST (CREATE) NEW SERVICE
// ==========================================
router.post('/', upload.single('icon'), async (req, res) => {
    const { title, category, description } = req.body;
    
    // ✅ FIX: Hardcode the URL path with forward slashes
    const image_url = req.file ? `/uploads/${req.file.filename}` : "";

    if (!title || !category) return res.status(400).json({ error: "Title and Category required" });

    try {
        await db.query("INSERT INTO services (title, category, description, image_url) VALUES (?, ?, ?, ?)", 
        [title, category, description, image_url]);
        res.json({ message: "Service added successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// PUT (UPDATE) SERVICE
// ==========================================
router.put('/:id', upload.single('icon'), async (req, res) => {
    const { title, category, description } = req.body;
    const { id } = req.params;

    try {
        // If a new file is uploaded, update image_url too
        if (req.file) {
            // ✅ FIX: Standardize URL format
            const image_url = `/uploads/${req.file.filename}`;
            
            const sql = "UPDATE services SET title=?, category=?, description=?, image_url=? WHERE id=?";
            await db.query(sql, [title, category, description, image_url, id]);
        } else {
            // Keep old image, only update text
            const sql = "UPDATE services SET title=?, category=?, description=? WHERE id=?";
            await db.query(sql, [title, category, description, id]);
        }
        res.json({ message: "Service updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// DELETE SERVICE
// ==========================================
router.delete('/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM services WHERE id = ?", [req.params.id]);
        res.json({ message: "Service deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;