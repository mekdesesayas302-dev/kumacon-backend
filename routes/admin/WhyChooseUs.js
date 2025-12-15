const express = require("express");
const router = express.Router();
const db = require("../../config/db"); // ✅ Correct path to your db.js

// =========================================================
// 1. GET ALL FEATURES
// =========================================================
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM why_choose_us ORDER BY created_at DESC");
    res.status(200).json(rows);
  } catch (err) {
    console.error("Error fetching features:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// =========================================================
// 2. CREATE NEW FEATURE
// =========================================================
router.post("/", async (req, res) => {
  try {
    const { title, description, icon, color } = req.body;
    
    const q = "INSERT INTO why_choose_us (title, description, icon, color) VALUES (?, ?, ?, ?)";
    const values = [
      title,
      description,
      icon || "CheckCircle",
      color || "slate"
    ];

    const [result] = await db.query(q, values);
    res.status(201).json({ message: "Feature created", id: result.insertId });
  } catch (err) {
    console.error("Error creating feature:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// =========================================================
// 3. UPDATE FEATURE
// =========================================================
router.put("/:id", async (req, res) => {
  try {
    const featureId = req.params.id;
    const { title, description, icon, color } = req.body;

    const q = "UPDATE why_choose_us SET title = ?, description = ?, icon = ?, color = ? WHERE id = ?";
    const values = [title, description, icon, color, featureId];

    await db.query(q, values);
    res.status(200).json({ message: "Feature updated successfully" });
  } catch (err) {
    console.error("Error updating feature:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// =========================================================
// 4. DELETE FEATURE
// =========================================================
router.delete("/:id", async (req, res) => {
  try {
    const featureId = req.params.id;
    const q = "DELETE FROM why_choose_us WHERE id = ?";

    await db.query(q, [featureId]);
    res.status(200).json({ message: "Feature deleted successfully" });
  } catch (err) {
    console.error("Error deleting feature:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

module.exports = router;