-- Emergency Blood Donor Finder Database Schema & Sample Dataset
-- Target Database: MySQL (also compatible with SQLite database initialization)

CREATE DATABASE IF NOT EXISTS blood_donor_db;
USE blood_donor_db;

-- --------------------------------------------------------
-- Table Structure for Users
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('donor', 'recipient', 'admin') NOT NULL DEFAULT 'recipient',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- Table Structure for Donors
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS Donors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    age INT NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    city VARCHAR(100) NOT NULL,
    latitude DECIMAL(9,6) NOT NULL,
    longitude DECIMAL(9,6) NOT NULL,
    last_donation_date DATE DEFAULT NULL,
    availability_status ENUM('Available', 'Unavailable') DEFAULT 'Available',
    approved_status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table Structure for BloodRequests
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS BloodRequests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    patient_name VARCHAR(100) NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    hospital_name VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    required_date DATE NOT NULL,
    urgency ENUM('Normal', 'Urgent', 'Critical') DEFAULT 'Normal',
    status ENUM('Pending', 'Fulfilled', 'Expired') DEFAULT 'Pending',
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table Structure for Hospitals
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS Hospitals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- Table Structure for Admins
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS Admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    access_level ENUM('SuperAdmin', 'Moderator') DEFAULT 'Moderator',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Table Structure for SearchHistory
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS SearchHistory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    blood_group VARCHAR(5) NOT NULL,
    city VARCHAR(100) NOT NULL,
    searched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE SET NULL
);

-- ========================================================
-- Seed Data
-- ========================================================

-- Bcrypt hash for password 'password123'
-- $2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q

-- Insert Admins
INSERT INTO Users (id, name, email, password, role) VALUES 
(1, 'System Admin', 'admin@bloodfinder.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'admin');

INSERT INTO Admins (user_id, access_level) VALUES (1, 'SuperAdmin');

-- Insert Recipient Users
INSERT INTO Users (id, name, email, password, role) VALUES 
(2, 'John Doe (Recipient)', 'john.recipient@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'recipient'),
(3, 'Sarah Connor', 'sarah.c@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'recipient'),
(4, 'Robert Tables', 'bobby.t@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'recipient');

-- Insert Hospitals
INSERT INTO Hospitals (name, city, address, phone, latitude, longitude) VALUES
('City General Hospital', 'New York', '100 Medical Plaza, NY 10001', '212-555-0199', 40.7128, -74.0060),
('St. Jude Research Center', 'Boston', '55 Research Way, Boston MA 02108', '617-555-0122', 42.3601, -71.0589),
('Apollo Health City', 'Hyderabad', 'Jubilee Hills, Hyderabad, 500033', '040-23607777', 17.4265, 78.4123),
('Lilavati Hospital', 'Mumbai', 'A-791, Bandra Reclamation, Bandra West, Mumbai, 400050', '022-26751000', 19.0504, 72.8276),
('Fortis Memorial Research Institute', 'Delhi', 'Sector 44, Gurugram, Delhi NCR, 122002', '0124-4962200', 28.4595, 77.0726);

-- Insert 100 Donor Users and Donors
-- User IDs 10 to 109 are reserved for Donors
-- Let's insert Users first, then Donors.

-- Major Cities base coordinates:
-- New York: 40.7128, -74.0060
-- Boston: 42.3601, -71.0589
-- Los Angeles: 34.0522, -118.2437
-- Hyderabad: 17.3850, 78.4867
-- Mumbai: 19.0760, 72.8777
-- Delhi: 28.7041, 77.1025
-- Bangalore: 12.9716, 77.5946
-- Chennai: 13.0827, 80.2707

-- SQL inserts generated for 100 donors:
-- (Format: User inserts, then Donor inserts)

-- USERS FOR DONORS
INSERT INTO Users (id, name, email, password, role) VALUES
(10, 'Aarav Mehta', 'aarav.mehta@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(11, 'Abhishek Sharma', 'abhishek.s@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(12, 'Aditi Rao', 'aditi.rao@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(13, 'Aishwarya Sen', 'aishwarya.sen@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(14, 'Alisha Patel', 'alisha.p@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(15, 'Amit Kumar', 'amit.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(16, 'Ananya Desai', 'ananya.desai@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(17, 'Aniket Joshi', 'aniket.j@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(18, 'Anjali Nair', 'anjali.nair@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(19, 'Arjun Reddy', 'arjun.reddy@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(20, 'Arvind Swamy', 'arvind.s@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(21, 'Bhavana Gupta', 'bhavana.g@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(22, 'Chaitanya Varma', 'chaitanya.v@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(23, 'Deepak Hooda', 'deepak.h@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(24, 'Deepika Padukone', 'deepika.p@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(25, 'Devendra Fadnavis', 'dev.f@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(26, 'Divya Dutta', 'divya.d@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(27, 'Ganesh Gaitonde', 'ganesh.g@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(28, 'Gaurav Kapoor', 'gaurav.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(29, 'Gayatri Devi', 'gayatri.d@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(30, 'Girish Karnad', 'girish.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(31, 'Harish Kalyan', 'harish.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(32, 'Isha Talwar', 'isha.t@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(33, 'Ishaan Khatter', 'ishaan.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(34, 'Jaideep Ahlawat', 'jaideep.a@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(35, 'Jaspreet Bumrah', 'jaspreet.b@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(36, 'Kajal Aggarwal', 'kajal.a@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(37, 'Karan Johar', 'karan.j@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(38, 'Karthik Sivakumar', 'karthik.s@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(39, 'Kavitha Ram', 'kavitha.r@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(40, 'Kiran Bedi', 'kiran.b@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(41, 'Kunal Kapoor', 'kunal.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(42, 'Lokesh Kanagaraj', 'lokesh.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(43, 'Madhavan Ranganathan', 'madhavan.r@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(44, 'Manish Malhotra', 'manish.m@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(45, 'Manoj Bajpayee', 'manoj.b@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(46, 'Meera Jasmine', 'meera.j@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(47, 'Mithali Raj', 'mithali.r@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(48, 'Nagarjuna Akkineni', 'nagarjuna.a@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(49, 'Nani Bellamkonda', 'nani.b@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(50, 'Naveen Polishetty', 'naveen.p@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(51, 'Nayanthara Kurian', 'nayanthara.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(52, 'Neeraj Chopra', 'neeraj.c@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(53, 'Nikhil Siddharth', 'nikhil.s@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(54, 'Nisha Kothari', 'nisha.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(55, 'Nitin Gadkari', 'nitin.g@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(56, 'Pankaj Tripathi', 'pankaj.t@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(57, 'Parvathy Thiruvothu', 'parvathy.t@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(58, 'Prabhas Raju', 'prabhas.r@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(59, 'Pranitha Subhash', 'pranitha.s@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(60, 'Prithvi Raj', 'prithvi.r@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(61, 'Radhika Apte', 'radhika.apte@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(62, 'Rahul Dravid', 'rahul.d@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(63, 'Rajkummar Rao', 'rajkummar.r@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(64, 'Ram Charan', 'ram.charan@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(65, 'Rashmika Mandanna', 'rashmika.m@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(66, 'Raveena Tandon', 'raveena.t@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(67, 'Rishabh Pant', 'rishabh.p@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(68, 'Rohan Bopanna', 'rohan.b@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(69, 'Sai Pallavi', 'sai.pallavi@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(70, 'Samantha Ruth', 'samantha.r@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(71, 'Sanjay Dutt', 'sanjay.d@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(72, 'Shreya Ghoshal', 'shreya.g@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(73, 'Siddharth Narayan', 'siddharth.n@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(74, 'Sonam Kapoor', 'sonam.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(75, 'Srinivas Mohan', 'srinivas.m@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(76, 'Surya Sivakumar', 'surya.s@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(77, 'Taapsee Pannu', 'taapsee.p@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(78, 'Tamannaah Bhatia', 'tamannaah.b@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(79, 'Trisha Krishnan', 'trisha.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(80, 'Vijay Chandrasekhar', 'vijay.c@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(81, 'Vikram Kennedy', 'vikram.k@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(82, 'Yash Gowda', 'yash.g@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(83, 'Yuvraj Singh', 'yuvraj.s@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(84, 'Michael Smith', 'michael.s@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(85, 'Emily Johnson', 'emily.j@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(86, 'James Williams', 'james.w@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(87, 'Olivia Brown', 'olivia.b@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(88, 'David Jones', 'david.j@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(89, 'Sophia Garcia', 'sophia.g@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(90, 'Robert Miller', 'robert.m@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(91, 'Isabella Davis', 'isabella.d@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(92, 'William Rodriguez', 'william.r@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(93, 'Mia Martinez', 'mia.m@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(94, 'Thomas Hernandez', 'thomas.h@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(95, 'Charlotte Lopez', 'charlotte.l@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(96, 'Danny DeVito', 'danny.d@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(97, 'Amelia Gonzalez', 'amelia.g@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(98, 'Richard Wilson', 'richard.w@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(99, 'Harper Anderson', 'harper.a@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(100, 'Joseph Thomas', 'joseph.t@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(101, 'Evelyn Taylor', 'evelyn.t@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(102, 'Charles Moore', 'charles.m@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(103, 'Abigail Martin', 'abigail.m@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(104, 'Christopher Jackson', 'chris.j@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(105, 'Emily White', 'emily.w@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(106, 'Daniel Harris', 'daniel.h@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(107, 'Elizabeth Martin', 'elizabeth.m@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(108, 'Matthew Thompson', 'matthew.t@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor'),
(109, 'Sofia Martinez', 'sofia.m@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'donor');

-- DONOR DETAILS (100 Donors)
-- Cities distributed: Bangalore, Mumbai, Delhi, Chennai, Hyderabad, New York, Boston, Los Angeles.
-- Coordinates perturbed around base:
-- Bangalore: 12.9716, 77.5946
-- Mumbai: 19.0760, 72.8777
-- Delhi: 28.7041, 77.1025
-- Chennai: 13.0827, 80.2707
-- Hyderabad: 17.3850, 78.4867
-- New York: 40.7128, -74.0060
-- Boston: 42.3601, -71.0589

INSERT INTO Donors (user_id, age, gender, blood_group, phone, city, latitude, longitude, last_donation_date, availability_status, approved_status) VALUES
(10, 28, 'Male', 'A+', '9876543210', 'Bangalore', 12.9816, 77.5946, '2026-02-15', 'Available', 'Approved'),
(11, 35, 'Male', 'A-', '9876543211', 'Bangalore', 12.9616, 77.5846, '2026-05-10', 'Unavailable', 'Approved'),
(12, 24, 'Female', 'B+', '9876543212', 'Bangalore', 12.9916, 77.6046, '2025-11-20', 'Available', 'Approved'),
(13, 31, 'Female', 'B-', '9876543213', 'Bangalore', 12.9516, 77.5746, NULL, 'Available', 'Approved'),
(14, 29, 'Female', 'O+', '9876543214', 'Bangalore', 12.9726, 77.5956, '2026-01-05', 'Available', 'Approved'),
(15, 42, 'Male', 'O-', '9876543215', 'Bangalore', 12.9706, 77.5936, '2026-04-12', 'Unavailable', 'Approved'),
(16, 27, 'Female', 'AB+', '9876543216', 'Bangalore', 12.9756, 77.6146, '2026-03-01', 'Available', 'Approved'),
(17, 33, 'Male', 'AB-', '9876543217', 'Bangalore', 12.9656, 77.5646, NULL, 'Available', 'Pending'),
(18, 26, 'Female', 'A+', '9876543218', 'Mumbai', 19.0860, 72.8777, '2026-03-10', 'Available', 'Approved'),
(19, 30, 'Male', 'A-', '9876543219', 'Mumbai', 19.0660, 72.8677, '2026-05-22', 'Unavailable', 'Approved'),
(20, 45, 'Male', 'B+', '9876543220', 'Mumbai', 19.0960, 72.8877, '2026-01-15', 'Available', 'Approved'),
(21, 23, 'Female', 'B-', '9876543221', 'Mumbai', 19.0560, 72.8577, NULL, 'Available', 'Approved'),
(22, 38, 'Male', 'O+', '9876543222', 'Mumbai', 19.0780, 72.8797, '2026-02-28', 'Available', 'Approved'),
(23, 34, 'Male', 'O-', '9876543223', 'Mumbai', 19.0740, 72.8757, '2026-05-01', 'Unavailable', 'Approved'),
(24, 29, 'Female', 'AB+', '9876543224', 'Mumbai', 19.0790, 72.8977, '2026-03-15', 'Available', 'Approved'),
(25, 52, 'Male', 'AB-', '9876543225', 'Mumbai', 19.0460, 72.8377, '2025-10-10', 'Available', 'Approved'),
(26, 37, 'Female', 'A+', '9876543226', 'Delhi', 28.7141, 77.1025, '2026-04-18', 'Unavailable', 'Approved'),
(27, 40, 'Male', 'A-', '9876543227', 'Delhi', 28.6941, 77.0925, NULL, 'Available', 'Approved'),
(28, 25, 'Male', 'B+', '9876543228', 'Delhi', 28.7241, 77.1125, '2026-02-10', 'Available', 'Approved'),
(29, 31, 'Female', 'B-', '9876543229', 'Delhi', 28.6841, 77.0825, '2026-03-05', 'Available', 'Approved'),
(30, 58, 'Male', 'O+', '9876543230', 'Delhi', 28.7051, 77.1035, '2026-01-20', 'Available', 'Approved'),
(31, 28, 'Male', 'O-', '9876543231', 'Delhi', 28.7031, 77.1015, '2026-05-15', 'Unavailable', 'Approved'),
(32, 27, 'Female', 'AB+', '9876543232', 'Delhi', 28.7091, 77.1225, '2026-03-25', 'Available', 'Approved'),
(33, 22, 'Male', 'AB-', '9876543233', 'Delhi', 28.6741, 77.0725, NULL, 'Available', 'Pending'),
(34, 43, 'Male', 'A+', '9876543234', 'Chennai', 13.0927, 80.2707, '2026-03-12', 'Available', 'Approved'),
(35, 32, 'Male', 'A-', '9876543235', 'Chennai', 13.0727, 80.2607, '2026-04-30', 'Unavailable', 'Approved'),
(36, 28, 'Female', 'B+', '9876543236', 'Chennai', 13.1027, 80.2807, NULL, 'Available', 'Approved'),
(37, 49, 'Male', 'B-', '9876543237', 'Chennai', 13.0627, 80.2507, '2025-12-05', 'Available', 'Approved'),
(38, 36, 'Male', 'O+', '9876543238', 'Chennai', 13.0847, 80.2727, '2026-02-14', 'Available', 'Approved'),
(39, 30, 'Female', 'O-', '9876543239', 'Chennai', 13.0807, 80.2687, '2026-05-02', 'Unavailable', 'Approved'),
(40, 50, 'Female', 'AB+', '9876543240', 'Chennai', 13.0877, 80.2907, '2026-01-30', 'Available', 'Approved'),
(41, 41, 'Male', 'AB-', '9876543241', 'Chennai', 13.0527, 80.2307, NULL, 'Available', 'Approved'),
(42, 33, 'Male', 'A+', '9876543242', 'Hyderabad', 17.3950, 78.4867, '2026-04-05', 'Unavailable', 'Approved'),
(43, 44, 'Male', 'A-', '9876543243', 'Hyderabad', 17.3750, 78.4767, NULL, 'Available', 'Approved'),
(44, 46, 'Male', 'B+', '9876543244', 'Hyderabad', 17.4050, 78.4967, '2026-03-08', 'Available', 'Approved'),
(45, 51, 'Male', 'B-', '9876543245', 'Hyderabad', 17.3650, 78.4567, '2026-01-20', 'Available', 'Approved'),
(46, 29, 'Female', 'O+', '9876543246', 'Hyderabad', 17.3870, 78.4887, '2026-02-25', 'Available', 'Approved'),
(47, 33, 'Female', 'O-', '9876543247', 'Hyderabad', 17.3830, 78.4847, '2026-05-18', 'Unavailable', 'Approved'),
(48, 56, 'Male', 'AB+', '9876543248', 'Hyderabad', 17.3900, 78.5067, '2026-03-01', 'Available', 'Approved'),
(49, 39, 'Male', 'AB-', '9876543249', 'Hyderabad', 17.3550, 78.4467, NULL, 'Available', 'Rejected'),
(50, 31, 'Male', 'A+', '9876543250', 'Pune', 18.5204, 73.8567, '2026-03-22', 'Available', 'Approved'),
(51, 35, 'Female', 'A-', '9876543251', 'Pune', 18.5104, 73.8467, '2026-05-12', 'Unavailable', 'Approved'),
(52, 28, 'Male', 'B+', '9876543252', 'Pune', 18.5304, 73.8667, '2026-02-18', 'Available', 'Approved'),
(53, 33, 'Male', 'B-', '9876543253', 'Pune', 18.5004, 73.8367, NULL, 'Available', 'Approved'),
(54, 25, 'Female', 'O+', '9876543254', 'Pune', 18.5224, 73.8587, '2026-01-30', 'Available', 'Approved'),
(55, 55, 'Male', 'O-', '9876543255', 'Pune', 18.5184, 73.8547, '2026-04-20', 'Unavailable', 'Approved'),
(56, 44, 'Male', 'AB+', '9876543256', 'Pune', 18.5254, 73.8767, '2026-03-11', 'Available', 'Approved'),
(57, 36, 'Female', 'AB-', '9876543257', 'Pune', 18.4904, 73.8167, NULL, 'Available', 'Approved'),
(58, 47, 'Male', 'A+', '9876543258', 'Kolkata', 22.5826, 88.3639, '2026-04-01', 'Unavailable', 'Approved'),
(59, 28, 'Female', 'A-', '9876543259', 'Kolkata', 22.5626, 88.3539, NULL, 'Available', 'Approved'),
(60, 42, 'Male', 'B+', '9876543260', 'Kolkata', 22.5926, 88.3739, '2026-02-10', 'Available', 'Approved'),
(61, 38, 'Female', 'B-', '9876543261', 'Kolkata', 22.5526, 88.3439, '2026-01-15', 'Available', 'Approved'),
(62, 53, 'Male', 'O+', '9876543262', 'Kolkata', 22.5746, 88.3659, '2026-03-05', 'Available', 'Approved'),
(63, 32, 'Male', 'O-', '9876543263', 'Kolkata', 22.5706, 88.3619, '2026-05-15', 'Unavailable', 'Approved'),
(64, 40, 'Male', 'AB+', '9876543264', 'Kolkata', 22.5776, 88.3839, '2026-02-28', 'Available', 'Approved'),
(65, 30, 'Female', 'AB-', '9876543265', 'Kolkata', 22.5426, 88.3239, NULL, 'Available', 'Approved'),
(66, 49, 'Female', 'A+', '9876543266', 'Ahmedabad', 23.0328, 72.5796, '2026-04-10', 'Unavailable', 'Approved'),
(67, 26, 'Male', 'A-', '9876543267', 'Ahmedabad', 23.0128, 72.5696, NULL, 'Available', 'Approved'),
(68, 52, 'Male', 'B+', '9876543268', 'Ahmedabad', 23.0428, 72.5896, '2026-02-14', 'Available', 'Approved'),
(69, 29, 'Female', 'B-', '9876543269', 'Ahmedabad', 23.0028, 72.5596, '2026-01-20', 'Available', 'Approved'),
(70, 37, 'Female', 'O+', '9876543270', 'Ahmedabad', 23.0248, 72.5816, '2026-03-10', 'Available', 'Approved'),
(71, 48, 'Male', 'O-', '9876543271', 'Ahmedabad', 23.0208, 72.5776, '2026-05-20', 'Unavailable', 'Approved'),
(72, 33, 'Female', 'AB+', '9876543272', 'Ahmedabad', 23.0378, 72.5996, '2026-03-15', 'Available', 'Approved'),
(73, 41, 'Male', 'AB-', '9876543273', 'Ahmedabad', 22.9928, 72.5396, NULL, 'Available', 'Approved'),
(74, 34, 'Female', 'A+', '9876543274', 'Jaipur', 26.9220, 75.7873, '2026-04-15', 'Unavailable', 'Approved'),
(75, 45, 'Male', 'A-', '9876543275', 'Jaipur', 26.9020, 75.7773, NULL, 'Available', 'Approved'),
(76, 48, 'Male', 'B+', '9876543276', 'Jaipur', 26.9320, 75.7973, '2026-02-20', 'Available', 'Approved'),
(77, 32, 'Female', 'B-', '9876543277', 'Jaipur', 26.8920, 75.7673, '2026-01-25', 'Available', 'Approved'),
(78, 30, 'Female', 'O+', '9876543278', 'Jaipur', 26.9140, 75.7893, '2026-03-05', 'Available', 'Approved'),
(79, 39, 'Female', 'O-', '9876543279', 'Jaipur', 26.9100, 75.7853, '2026-05-18', 'Unavailable', 'Approved'),
(80, 50, 'Male', 'AB+', '9876543280', 'Jaipur', 26.9270, 75.8073, '2026-03-10', 'Available', 'Approved'),
(81, 46, 'Male', 'AB-', '9876543281', 'Jaipur', 26.8820, 75.7473, NULL, 'Available', 'Pending'),
(82, 38, 'Male', 'A+', '9876543282', 'Lucknow', 26.8467, 80.9462, '2026-04-22', 'Unavailable', 'Approved'),
(83, 44, 'Male', 'B+', '9876543283', 'Lucknow', 26.8567, 80.9562, '2026-02-28', 'Available', 'Approved'),
(84, 34, 'Male', 'A+', '2125550144', 'New York', 40.7228, -74.0060, '2026-02-15', 'Available', 'Approved'),
(85, 29, 'Female', 'A-', '2125550145', 'New York', 40.7028, -74.0160, '2026-05-10', 'Unavailable', 'Approved'),
(86, 39, 'Male', 'B+', '2125550146', 'New York', 40.7328, -73.9960, '2025-11-20', 'Available', 'Approved'),
(87, 31, 'Female', 'B-', '2125550147', 'New York', 40.6928, -74.0260, NULL, 'Available', 'Approved'),
(88, 44, 'Male', 'O+', '2125550148', 'New York', 40.7138, -74.0050, '2026-01-05', 'Available', 'Approved'),
(89, 25, 'Female', 'O-', '2125550149', 'New York', 40.7118, -74.0070, '2026-04-12', 'Unavailable', 'Approved'),
(90, 52, 'Male', 'AB+', '2125550150', 'New York', 40.7178, -73.9860, '2026-03-01', 'Available', 'Approved'),
(91, 23, 'Female', 'AB-', '2125550151', 'New York', 40.7078, -74.0260, NULL, 'Available', 'Pending'),
(92, 36, 'Male', 'A+', '6175550170', 'Boston', 42.3701, -71.0589, '2026-03-10', 'Available', 'Approved'),
(93, 28, 'Female', 'A-', '6175550171', 'Boston', 42.3501, -71.0489, '2026-05-22', 'Unavailable', 'Approved'),
(94, 45, 'Male', 'B+', '6175550172', 'Boston', 42.3801, -71.0689, '2026-01-15', 'Available', 'Approved'),
(95, 30, 'Female', 'B-', '6175550173', 'Boston', 42.3401, -71.0389, NULL, 'Available', 'Approved'),
(96, 55, 'Male', 'O+', '6175550174', 'Boston', 42.3621, -71.0569, '2026-02-28', 'Available', 'Approved'),
(97, 27, 'Female', 'O-', '6175550175', 'Boston', 42.3581, -71.0609, '2026-05-01', 'Unavailable', 'Approved'),
(98, 48, 'Male', 'AB+', '6175550176', 'Boston', 42.3651, -71.0789, '2026-03-15', 'Available', 'Approved'),
(99, 24, 'Female', 'AB-', '6175550177', 'Boston', 42.3301, -71.0189, '2025-10-10', 'Available', 'Approved'),
(100, 42, 'Male', 'A+', '2135550180', 'Los Angeles', 34.0622, -118.2437, '2026-04-18', 'Unavailable', 'Approved'),
(101, 33, 'Female', 'A-', '2135550181', 'Los Angeles', 34.0422, -118.2337, NULL, 'Available', 'Approved'),
(102, 58, 'Male', 'B+', '2135550182', 'Los Angeles', 34.0722, -118.2537, '2026-02-10', 'Available', 'Approved'),
(103, 31, 'Female', 'B-', '2135550183', 'Los Angeles', 34.0322, -118.2237, '2026-03-05', 'Available', 'Approved'),
(104, 38, 'Male', 'O+', '2135550184', 'Los Angeles', 34.0532, -118.2427, '2026-01-20', 'Available', 'Approved'),
(105, 30, 'Female', 'O-', '2135550185', 'Los Angeles', 34.0512, -118.2447, '2026-05-15', 'Unavailable', 'Approved'),
(106, 40, 'Male', 'AB+', '2135550186', 'Los Angeles', 34.0572, -118.2637, '2026-03-25', 'Available', 'Approved'),
(107, 29, 'Female', 'AB-', '2135550187', 'Los Angeles', 34.0222, -118.2137, NULL, 'Available', 'Pending'),
(108, 35, 'Male', 'A+', '9876543284', 'Lucknow', 26.8367, 80.9362, '2026-03-12', 'Available', 'Approved'),
(109, 27, 'Female', 'B+', '9876543285', 'Lucknow', 26.8667, 80.9662, '2026-04-30', 'Unavailable', 'Approved');

-- Insert Sample Blood Requests
INSERT INTO BloodRequests (id, user_id, patient_name, blood_group, hospital_name, city, phone, required_date, urgency, status, message) VALUES
(1, 2, 'Emily Smith', 'A+', 'City General Hospital', 'New York', '212-555-0199', '2026-06-30', 'Critical', 'Pending', 'Urgent bypass surgery requirement. Please contact ASAP.'),
(2, 3, 'Karan Sharma', 'B+', 'Lilavati Hospital', 'Mumbai', '9988776655', '2026-07-02', 'Urgent', 'Pending', 'Platelet count dropping due to severe dengue.'),
(3, 4, 'John Connor', 'O-', 'Fortis Memorial Research Institute', 'Delhi', '9898989898', '2026-06-28', 'Critical', 'Pending', 'Accident emergency case. Need O negative donor.'),
(4, 2, 'Alice Johnson', 'AB+', 'St. Jude Research Center', 'Boston', '617-555-0122', '2026-07-15', 'Normal', 'Fulfilled', 'Scheduled surgery, matching donor found and blood received.');

-- Insert Sample Search History
INSERT INTO SearchHistory (user_id, blood_group, city) VALUES
(2, 'A+', 'New York'),
(2, 'O-', 'New York'),
(3, 'B+', 'Mumbai'),
(NULL, 'O-', 'Delhi'),
(NULL, 'AB+', 'Bangalore');
