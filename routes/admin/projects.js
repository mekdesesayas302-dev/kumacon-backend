const express = require('express');
const router = express.Router();
const db = require('../../config/db'); 
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ==========================================
// FILE UPLOAD CONFIGURATION
// ==========================================
const uploadDir = path.join(process.cwd(), 'public', 'uploads');

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Clean filename (remove spaces, lowercase)
        const cleanName = file.originalname.replace(/\s+/g, '-').toLowerCase();
        cb(null, 'proj-' + Date.now() + '-' + cleanName);
    }
});
const upload = multer({ storage: storage });

// ==========================================
// 1. GET ALL PROJECTS
// ==========================================
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM projects ORDER BY created_at DESC");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 2. GET SINGLE PROJECT
// ==========================================
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query("SELECT * FROM projects WHERE id = ?", [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: "Project not found" });
        }

        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 3. POST (CREATE) NEW PROJECT
// ==========================================
router.post('/', upload.single('image'), async (req, res) => {
    // ✅ Added status and client to extraction
    const { title, category, description, location, date_text, status, client } = req.body;
    
    const image_url = req.file ? `/uploads/${req.file.filename}` : "";

    if (!title || !category) return res.status(400).json({ error: "Title and Category required" });

    try {
        // ✅ Updated SQL to include status and client
        const sql = `
            INSERT INTO projects 
            (title, category, description, location, date_text, status, client, image_url) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        await db.query(sql, [
            title, 
            category, 
            description, 
            location, 
            date_text, 
            status || "Ongoing", // Default if empty
            client, 
            image_url
        ]);

        res.json({ message: "Project added successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 4. PUT (UPDATE) PROJECT
// ==========================================
router.put('/:id', upload.single('image'), async (req, res) => {
    // ✅ Added status and client to extraction
    const { title, category, description, location, date_text, status, client } = req.body;
    const { id } = req.params;

    try {
        if (req.file) {
            // If new image is uploaded, update image_url AND new fields
            const image_url = `/uploads/${req.file.filename}`;
            const sql = `
                UPDATE projects 
                SET title=?, category=?, description=?, location=?, date_text=?, status=?, client=?, image_url=? 
                WHERE id=?
            `;
            await db.query(sql, [title, category, description, location, date_text, status, client, image_url, id]);
        } else {
            // If NO new image, keep old image, only update text fields
            const sql = `
                UPDATE projects 
                SET title=?, category=?, description=?, location=?, date_text=?, status=?, client=? 
                WHERE id=?
            `;
            await db.query(sql, [title, category, description, location, date_text, status, client, id]);
        }
        res.json({ message: "Project updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// 5. DELETE PROJECT
// ==========================================
router.delete('/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM projects WHERE id = ?", [req.params.id]);
        res.json({ message: "Project deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;