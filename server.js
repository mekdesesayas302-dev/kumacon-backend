const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Connect to Database
const db = require('./config/db'); 

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json());

// =========================================================
// ✅ FIXED: SERVE STATIC FILES
// =========================================================
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

// =========================================================
// 🔧 HEALTH CHECK & FAVICON FIX
// =========================================================
app.get("/", (req, res) => {
  res.status(200).send("✅ KumaCon API is running");
});

// 🔧 Fix: Silence the browser's 404 error for the icon
app.get('/favicon.ico', (req, res) => res.status(204));

// --- Routes ---
app.use('/api/auth', require('./routes/admin/auth'));
app.use('/api/projects', require('./routes/admin/projects'));
app.use('/api/services', require('./routes/admin/service'));
app.use('/api/team', require('./routes/admin/team_members'));
app.use('/api/news', require('./routes/admin/news'));
app.use('/api/contact', require('./routes/admin/contact_submissions'));
app.use('/api/about', require('./routes/admin/company_about'));
app.use('/api/partners', require('./routes/admin/partners'));
app.use('/api/settings', require('./routes/admin/settings'));
app.use('/api/faqs', require('./routes/admin/faqs'));
app.use('/api/gallery', require('./routes/admin/gallery'));
app.use('/api/testimonials', require('./routes/admin/testimonials'));
app.use('/api/why-choose', require('./routes/admin/WhyChooseUs'));
app.use('/api/stats', require('./routes/admin/Stats'));

// --- Global Error Handler ---
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send({ message: 'Something went wrong on the server!' });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));