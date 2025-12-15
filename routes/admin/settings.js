const express = require('express');
const router = express.Router();
const db = require('../../config/db');

// GET SETTINGS
router.get('/', async (req, res) => {
    try {
        // We only fetch the first row
        const [rows] = await db.query("SELECT * FROM settings LIMIT 1");
        res.json(rows[0] || {});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPDATE SETTINGS
router.post('/', async (req, res) => {
    try {
        const { 
            description, address, 
            phone1, phone2, 
            email1, email2, 
            facebook, twitter, linkedin, instagram 
        } = req.body;

        const [existing] = await db.query("SELECT id FROM settings LIMIT 1");

        if (existing.length > 0) {
            // Update
            await db.query(
                `UPDATE settings SET 
                description=?, address=?, 
                phone1=?, phone2=?, 
                email1=?, email2=?, 
                facebook=?, twitter=?, linkedin=?, instagram=? 
                WHERE id=?`,
                [description, address, phone1, phone2, email1, email2, facebook, twitter, linkedin, instagram, existing[0].id]
            );
        } else {
            // Insert
            await db.query(
                `INSERT INTO settings 
                (description, address, phone1, phone2, email1, email2, facebook, twitter, linkedin, instagram) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [description, address, phone1, phone2, email1, email2, facebook, twitter, linkedin, instagram]
            );
        }

        res.json({ message: "Settings updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;