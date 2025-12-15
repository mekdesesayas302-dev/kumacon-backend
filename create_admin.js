const bcrypt = require('bcryptjs');
const db = require('./config/db');

const createAdmin = async () => {
    const username = 'admin';
    const password = 'password123'; // CHANGE THIS
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    try {
        await db.query("INSERT INTO admins (username, password) VALUES (?, ?)", [username, hash]);
        console.log("Admin created successfully");
        process.exit();
    } catch (err) {
        console.error(err);
    }
};

createAdmin();