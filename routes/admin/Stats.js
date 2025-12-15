const express = require("express");
const router = express.Router();
const db = require("../../config/db");

// 1. GET ALL STATS
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM company_stats");
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json(err);
  }
});

// 2. CREATE NEW STAT
router.post("/", async (req, res) => {
  try {
    const { value, label, color } = req.body;
    const [result] = await db.query("INSERT INTO company_stats (value, label, color) VALUES (?, ?, ?)", [value, label, color]);
    res.status(201).json({ id: result.insertId, message: "Stat created" });
  } catch (err) {
    res.status(500).json(err);
  }
});

// 3. UPDATE STAT
router.put("/:id", async (req, res) => {
  try {
    const { value, label, color } = req.body;
    await db.query("UPDATE company_stats SET value = ?, label = ?, color = ? WHERE id = ?", [value, label, color, req.params.id]);
    res.status(200).json({ message: "Stat updated" });
  } catch (err) {
    res.status(500).json(err);
  }
});

// 4. DELETE STAT
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM company_stats WHERE id = ?", [req.params.id]);
    res.status(200).json({ message: "Stat deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;