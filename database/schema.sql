SET NAMES utf8mb4;
    CREATE DATABASE IF NOT EXISTS personal_projects
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
USE personal_projects;

DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    pass_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE projects (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    category_id INT UNSIGNED NULL,
    title VARCHAR(100) NOT NULL,
    description LONGTEXT,
    status ENUM('active', 'done', 'dead') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_projects_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_projects_category
    FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL,
    INDEX idx_projects_user (user_id)
);

INSERT INTO categories (name) VALUES ('University'), ('Personal'), ('Work');

INSERT INTO users (id, username, email, pass_hash)
VALUES (1, 'Demo user', 'demo@projects.local', 'not-set-until');
INSERT INTO projects (user_id, category_id, title, description, status) VALUES
    (1, 1, '3D game', 'Made with Unity, uses C#. Working basic character controller. Needs work on levels and gameplay elements.', 'active'),
    (1, NULL, 'Android app', 'Published to Google Play Store and Github. Made with Kotlin and Jetpack compose, using modern Android standards and Material 3.', 'active'),
    (1, 2, 'Online platform', 'Frontend uses React and the backend is written in Rust.', 'active');

GRANT SELECT, INSERT, UPDATE, DELETE on * TO projects;