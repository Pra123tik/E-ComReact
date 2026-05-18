-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS data_user;

-- Use the database
USE data_user;

-- Create the users table to store employee information
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  firstName VARCHAR(255),
  lastName VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  phoneNumber VARCHAR(20),
  password VARCHAR(255) NOT NULL,
  companyName VARCHAR(255),
  role ENUM('Employee', 'Manager', 'Admin') DEFAULT 'Employee',
  designation VARCHAR(255),
  department VARCHAR(255),
  jobLocation VARCHAR(255),
  dateOfBirth DATE,
  bloodGroup VARCHAR(10),
  photo VARCHAR(255),
  technicalSkills TEXT,
  employeeId VARCHAR(10) UNIQUE,
  gender ENUM('Male', 'Female', 'Other'),
  confirmPassword VARCHAR(255),
  joiningDate DATE,
  `exists` TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create the leaves table
CREATE TABLE IF NOT EXISTS leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employeeId VARCHAR(10),
  leave_type VARCHAR(50),
  start_date DATE,
  end_date DATE,
  reason TEXT,
  only_tomorrow BOOLEAN DEFAULT FALSE,
  half_day BOOLEAN DEFAULT FALSE,
  status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
  companyName VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Optional: Create an index on email for faster lookups
CREATE INDEX idx_email ON users(email);
CREATE INDEX idx_employeeId ON users(employeeId);
CREATE INDEX idx_companyName ON users(companyName);
