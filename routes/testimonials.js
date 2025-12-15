const express = require('express');
const router = express.Router();
const db = require('../../config/db'); // CHECK THIS PATH matches your folder structure

// GET ALL
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM testimonials ORDER BY id DESC");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST (ADD)
router.post('/', async (req, res) => {
    try {
        const { author, role, company, text } = req.body;
        await db.query(
            "INSERT INTO testimonials (author, role, company, text) VALUES (?, ?, ?, ?)", 
            [author, role, company, text]
        );
        res.json({ message: "Testimonial added" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE
router.delete('/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM testimonials WHERE id = ?", [req.params.id]);
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;