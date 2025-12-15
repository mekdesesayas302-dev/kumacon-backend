const express = require("express");
const router = express.Router();
const db = require("../../config/db"); // Ensure this path matches your structure

// 1. GET ALL FAQs
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM faqs ORDER BY created_at DESC");
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});

// 2. CREATE FAQ
router.post("/", async (req, res) => {
  try {
    const { question, answer } = req.body;
    const [result] = await db.query("INSERT INTO faqs (question, answer) VALUES (?, ?)", [question, answer]);
    res.status(201).json({ id: result.insertId, message: "FAQ created" });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});

// 3. UPDATE FAQ
router.put("/:id", async (req, res) => {
  try {
    const { question, answer } = req.body;
    await db.query("UPDATE faqs SET question = ?, answer = ? WHERE id = ?", [question, answer, req.params.id]);
    res.status(200).json({ message: "FAQ updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});

// 4. DELETE FAQ
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM faqs WHERE id = ?", [req.params.id]);
    res.status(200).json({ message: "FAQ deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
});

module.exports = router;