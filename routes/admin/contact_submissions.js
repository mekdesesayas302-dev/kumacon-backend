const express = require('express');
const router = express.Router();
const db = require('../../config/db'); // Points to the file we fixed above

// 1. POST: Save new message
router.post('/', async (req, res) => {
    try {
        console.log("📥 Receiving Data:", req.body);
        
        const { name, email, phone, serviceType, message, subject } = req.body;
        
        // Handle fallback if serviceType is missing
        const finalService = serviceType || subject || 'General Inquiry';

        const sql = `INSERT INTO contact_submissions (name, email, phone, service_type, message) VALUES (?, ?, ?, ?, ?)`;
        
        // ✅ FIX: Use 'db.query' directly (because db is already a promise)
        await db.query(sql, [name, email, phone, finalService, message]);

        console.log("✅ Message Saved Successfully");
        res.status(201).json({ message: 'Message sent successfully' });

    } catch (error) {
        console.error("❌ Database Error:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// 2. GET: Fetch all messages
router.get('/', async (req, res) => {
    try {
        const sql = `SELECT * FROM contact_submissions ORDER BY created_at DESC`;
        
        // ✅ FIX: Use 'db.query' directly
        const [rows] = await db.query(sql);

        const formattedRows = rows.map(row => ({
            id: row.id,
            name: row.name,
            email: row.email,
            phone: row.phone,
            message: row.message,
            status: row.status,
            createdAt: row.created_at,
            serviceType: row.service_type
        }));

        res.json(formattedRows);
    } catch (error) {
        console.error("❌ Fetch Error:", error);
        res.status(500).json({ message: 'Error fetching messages' });
    }
});

// 3. DELETE: Remove message
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM contact_submissions WHERE id = ?', [req.params.id]);
        res.json({ message: 'Deleted' });
    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// 4. PATCH: Update status
router.patch('/:id/status', async (req, res) => {
    try {
        await db.query('UPDATE contact_submissions SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
        res.json({ message: 'Updated' });
    } catch (error) {
        console.error("Update Error:", error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;