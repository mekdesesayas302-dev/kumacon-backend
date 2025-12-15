const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'kumacon',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// ✅ FIX: Export 'pool.promise()' directly.
// This prevents the "not a promise" error in your routes.
module.exports = pool.promise();