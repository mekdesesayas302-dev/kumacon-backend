const express = require('express');
const router = express.Router();
const db = require('../../config/db'); // Correct path for being inside routes/admin/

// GET ALL TESTIMONIALS
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM testimonials ORDER BY id DESC");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ADD TESTIMONIAL
router.post('/', async (req, res) => {
    try {
        const { author, role, company, text } = req.body;
        
        await db.query(
            "INSERT INTO testimonials (author, role, company, text) VALUES (?, ?, ?, ?)", 
            [author, role, company, text]
        );
        
        res.json({ message: "Testimonial added successfully" });
    } catch (err) {
        console.error("Database Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE TESTIMONIAL
router.delete('/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM testimonials WHERE id = ?", [req.params.id]);
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;