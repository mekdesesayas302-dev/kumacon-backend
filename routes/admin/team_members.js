const express = require('express');
const router = express.Router();
const db = require('../../config/db'); 
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ==========================================
// ✅ FIX: SAVE TO 'public/uploads'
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
        const cleanName = file.originalname.replace(/\s+/g, '-').toLowerCase();
        cb(null, 'team-' + Date.now() + '-' + cleanName);
    }
});

const upload = multer({ storage: storage });

// --- ROUTES ---

// GET: Fetch all
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM team_members ORDER BY id DESC");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST: Add new
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { name, role, bio } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : null;

        await db.query("INSERT INTO team_members (name, role, bio, image) VALUES (?, ?, ?, ?)", 
            [name, role, bio, image]);

        res.json({ message: "Member added successfully" });
    } catch (err) {
        console.error(err); 
        res.status(500).json({ error: err.message });
    }
});

// ✅ PUT: Update existing (New!)
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
        const { name, role, bio } = req.body;
        const { id } = req.params;

        if (req.file) {
            // Case 1: New Image Uploaded -> Update Everything
            const image = `/uploads/${req.file.filename}`;
            const sql = "UPDATE team_members SET name=?, role=?, bio=?, image=? WHERE id=?";
            await db.query(sql, [name, role, bio, image, id]);
        } else {
            // Case 2: No New Image -> Keep Old Image (Update Text Only)
            const sql = "UPDATE team_members SET name=?, role=?, bio=? WHERE id=?";
            await db.query(sql, [name, role, bio, id]);
        }

        res.json({ message: "Member updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE: Remove member
router.delete('/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM team_members WHERE id = ?", [req.params.id]);
        res.json({ message: "Deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;