-- Create DataBase (Usually auto-created in 000webhost, so this line might be optional)
-- CREATE DATABASE IF NOT EXISTS docsearch_db;
-- USE docsearch_db;

-- Create `doctors` table
CREATE TABLE IF NOT EXISTS doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    specialty VARCHAR(100) NOT NULL,
    experience_years INT NOT NULL,
    hospital VARCHAR(255) NOT NULL
);

-- Insert Dummy Data
INSERT INTO doctors (name, specialty, experience_years, hospital) VALUES 
('Dr. Sarah Jenkins', 'Cardiologist', 12, 'City Heart Center'),
('Dr. Michael Chen', 'Neurologist', 8, 'Metro General Hospital'),
('Dr. Emily Davis', 'Pediatrician', 15, 'Children''s Healthcare'),
('Dr. Robert Wilson', 'Orthopedist', 20, 'Spine & Joint Institute'),
('Dr. Amanda Torres', 'Cardiologist', 5, 'Westside Clinic'),
('Dr. James Smith', 'Dermatologist', 10, 'Skin Care Center'),
('Dr. William Brown', 'Neurologist', 14, 'Downtown Medical Center'),
('Dr. Olivia Garcia', 'Pediatrician', 6, 'Sunrise Pediatrics');
