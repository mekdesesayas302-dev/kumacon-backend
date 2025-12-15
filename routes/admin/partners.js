const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ==========================================
// ✅ FIX 1: USE ABSOLUTE PATH (process.cwd)
// ==========================================
// This finds your project ROOT, then looks for 'public/uploads'
const uploadDir = path.join(process.cwd(), 'public', 'uploads');

// Create folder if missing
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`📂 Created folder: ${uploadDir}`);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir); // Save to Root/public/uploads
    },
    filename: (req, file, cb) => {
        // Clean filename to remove spaces
        const cleanName = file.originalname.replace(/\s+/g, '-');
        cb(null, 'partner-' + Date.now() + '-' + cleanName);
    }
});
const upload = multer({ storage: storage });

// ==========================================
// ROUTES
// ==========================================

router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM partners ORDER BY id DESC");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', upload.single('logo'), async (req, res) => {
    try {
        const { name, category, website } = req.body;
        
        // ✅ FIX 2: FORCE FORWARD SLASHES FOR URL
        // Do not use path.join here. Hardcode the string to ensure browser compatibility.
        const logo = req.file ? `/uploads/${req.file.filename}` : null;

        console.log("Saving Partner:", { name, logo }); // Debug log

        await db.query(
            "INSERT INTO partners (name, category, website, logo) VALUES (?, ?, ?, ?)", 
            [name, category, website || '', logo] 
        );
        
        res.json({ message: "Partner added successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', upload.single('logo'), async (req, res) => {
    try {
        const { name, category, website } = req.body;
        const id = req.params.id;

        if (req.file) {
            // ✅ FIX 2: FORCE FORWARD SLASHES
            const logo = `/uploads/${req.file.filename}`;
            
            await db.query(
                "UPDATE partners SET name=?, category=?, website=?, logo=? WHERE id=?", 
                [name, category, website || '', logo, id]
            );
        } else {
            // Keep old image
            await db.query(
                "UPDATE partners SET name=?, category=?, website=? WHERE id=?", 
                [name, category, website || '', id]
            );
        }
        
        res.json({ message: "Partner updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM partners WHERE id = ?", [req.params.id]);
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;