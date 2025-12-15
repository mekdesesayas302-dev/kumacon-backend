CREATE DATABASE IF NOT EXISTS kumacon_db;
USE kumacon_db;

-- 1. Admin Users
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- 2. Projects (Matches your Frontend Data)
CREATE TABLE projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    location VARCHAR(255),
    description TEXT,
    image_url VARCHAR(255),
    date_text VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Team Members
CREATE TABLE team_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    position VARCHAR(255),
    image_url VARCHAR(255),
    linkedin VARCHAR(255),
    facebook VARCHAR(255),
    email VARCHAR(255)
);

-- 4. Services
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255),
    description TEXT,
    icon_name VARCHAR(50) -- Store icon name string (e.g., 'Building2')
);

-- 5. Contact Messages
CREATE TABLE contact_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(50),
    service_interest VARCHAR(100),
    message TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. About Info (Dynamic Text)
CREATE TABLE about_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    section_key VARCHAR(50) UNIQUE, 
    content TEXT
);