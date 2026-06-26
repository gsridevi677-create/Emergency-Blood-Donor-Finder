const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3');
const path = require('path');
const fs = require('fs');

require('dotenv').config();

let mysqlPool = null;
let sqliteDb = null;
let isSQLite = false;

// Check if MySQL details are available in environment variables
const useMySQL = process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME;

async function initDatabase() {
  if (useMySQL) {
    try {
      console.log('Connecting to MySQL database...');
      mysqlPool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: parseInt(process.env.DB_PORT || '3306'),
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      // Test the connection
      const connection = await mysqlPool.getConnection();
      console.log('MySQL connected successfully.');
      connection.release();
      isSQLite = false;
    } catch (err) {
      console.error('MySQL connection failed. Falling back to SQLite.', err.message);
      setupSQLite();
    }
  } else {
    console.log('No MySQL configuration detected. Initializing SQLite...');
    setupSQLite();
  }
}

function setupSQLite() {
  isSQLite = true;
  const dbPath = path.join(__dirname, '..', 'blood_donor.sqlite');
  const dbExists = fs.existsSync(dbPath);

  sqliteDb = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening SQLite database:', err.message);
    } else {
      console.log(`SQLite connected successfully at: ${dbPath}`);
      if (!dbExists) {
        console.log('SQLite database not found. Creating tables and seeding 100 donors...');
        seedSQLiteDatabase();
      }
    }
  });
}

// Helper to run SQLite queries as promises
function sqliteQueryRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    sqliteDb.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ insertId: this.lastID, affectedRows: this.changes });
    });
  });
}

function sqliteQueryAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    sqliteDb.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function query(sql, params = []) {
  // Ensure db is initialized
  if (!mysqlPool && !sqliteDb) {
    await initDatabase();
  }

  if (!isSQLite) {
    // For MySQL, replace placeholder styles if needed (mysql2 uses ? which is same as SQLite)
    const [results] = await mysqlPool.execute(sql, params);
    return results;
  } else {
    // For SQLite, convert MySQL-specific queries if any.
    // Replace mysql-specific backticks/functions if necessary, but standard SQL will be used.
    const cleanSql = sql.replace(/LIMIT \?, \?/gi, (match) => {
      // SQLite handles LIMIT offset, count differently or we can keep standard LIMIT count OFFSET offset
      return match;
    });

    const isSelect = /^\s*(SELECT|PRAGMA|SHOW|EXPLAIN|WITH)/i.test(cleanSql);
    if (isSelect) {
      return await sqliteQueryAll(cleanSql, params);
    } else {
      const result = await sqliteQueryRun(cleanSql, params);
      // Mock MySQL insert result headers
      return result;
    }
  }
}

// Function to seed SQLite database with identical tables & data as MySQL
async function seedSQLiteDatabase() {
  try {
    // Enable Foreign Keys in SQLite
    await sqliteQueryRun('PRAGMA foreign_keys = ON;');

    // 1. Create Users
    await sqliteQueryRun(`
      CREATE TABLE IF NOT EXISTS Users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'recipient',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Create Donors
    await sqliteQueryRun(`
      CREATE TABLE IF NOT EXISTS Donors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE,
        age INTEGER NOT NULL,
        gender TEXT NOT NULL,
        blood_group TEXT NOT NULL,
        phone TEXT NOT NULL,
        city TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        last_donation_date TEXT,
        availability_status TEXT DEFAULT 'Available',
        approved_status TEXT DEFAULT 'Pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
      )
    `);

    // 3. Create BloodRequests
    await sqliteQueryRun(`
      CREATE TABLE IF NOT EXISTS BloodRequests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        patient_name TEXT NOT NULL,
        blood_group TEXT NOT NULL,
        hospital_name TEXT NOT NULL,
        city TEXT NOT NULL,
        phone TEXT NOT NULL,
        required_date TEXT NOT NULL,
        urgency TEXT DEFAULT 'Normal',
        status TEXT DEFAULT 'Pending',
        message TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
      )
    `);

    // 4. Create Hospitals
    await sqliteQueryRun(`
      CREATE TABLE IF NOT EXISTS Hospitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        city TEXT NOT NULL,
        address TEXT NOT NULL,
        phone TEXT NOT NULL,
        latitude REAL,
        longitude REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 5. Create Admins
    await sqliteQueryRun(`
      CREATE TABLE IF NOT EXISTS Admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE,
        access_level TEXT DEFAULT 'Moderator',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
      )
    `);

    // 6. Create SearchHistory
    await sqliteQueryRun(`
      CREATE TABLE IF NOT EXISTS SearchHistory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NULL,
        blood_group TEXT NOT NULL,
        city TEXT NOT NULL,
        searched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE SET NULL
      )
    `);

    console.log('Tables created. Seeding data...');

    // Seed Admin
    await sqliteQueryRun("INSERT INTO Users (id, name, email, password, role) VALUES (1, 'System Admin', 'admin@bloodfinder.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'admin')");
    await sqliteQueryRun("INSERT INTO Admins (user_id, access_level) VALUES (1, 'SuperAdmin')");

    // Seed Recipients
    await sqliteQueryRun("INSERT INTO Users (id, name, email, password, role) VALUES (2, 'John Doe (Recipient)', 'john.recipient@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'recipient')");
    await sqliteQueryRun("INSERT INTO Users (id, name, email, password, role) VALUES (3, 'Sarah Connor', 'sarah.c@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'recipient')");
    await sqliteQueryRun("INSERT INTO Users (id, name, email, password, role) VALUES (4, 'Robert Tables', 'bobby.t@example.com', '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q', 'recipient')");

    // Seed Hospitals
    await sqliteQueryRun("INSERT INTO Hospitals (name, city, address, phone, latitude, longitude) VALUES ('City General Hospital', 'New York', '100 Medical Plaza, NY 10001', '212-555-0199', 40.7128, -74.0060)");
    await sqliteQueryRun("INSERT INTO Hospitals (name, city, address, phone, latitude, longitude) VALUES ('St. Jude Research Center', 'Boston', '55 Research Way, Boston MA 02108', '617-555-0122', 42.3601, -71.0589)");
    await sqliteQueryRun("INSERT INTO Hospitals (name, city, address, phone, latitude, longitude) VALUES ('Apollo Health City', 'Hyderabad', 'Jubilee Hills, Hyderabad, 500033', '040-23607777', 17.4265, 78.4123)");
    await sqliteQueryRun("INSERT INTO Hospitals (name, city, address, phone, latitude, longitude) VALUES ('Lilavati Hospital', 'Mumbai', 'A-791, Bandra Reclamation, Bandra West, Mumbai, 400050', '022-26751000', 19.0504, 72.8276)");
    await sqliteQueryRun("INSERT INTO Hospitals (name, city, address, phone, latitude, longitude) VALUES ('Fortis Memorial Research Institute', 'Delhi', 'Sector 44, Gurugram, Delhi NCR, 122002', '0124-4962200', 28.4595, 77.0726)");

    // Define the 100 donor users and profiles to insert
    const donorsData = [
      { id: 10, name: 'Aarav Mehta', email: 'aarav.mehta@example.com', age: 28, gender: 'Male', blood_group: 'A+', phone: '9876543210', city: 'Bangalore', lat: 12.9816, lng: 77.5946, date: '2026-02-15', status: 'Available', approved: 'Approved' },
      { id: 11, name: 'Abhishek Sharma', email: 'abhishek.s@example.com', age: 35, gender: 'Male', blood_group: 'A-', phone: '9876543211', city: 'Bangalore', lat: 12.9616, lng: 77.5846, date: '2026-05-10', status: 'Unavailable', approved: 'Approved' },
      { id: 12, name: 'Aditi Rao', email: 'aditi.rao@example.com', age: 24, gender: 'Female', blood_group: 'B+', phone: '9876543212', city: 'Bangalore', lat: 12.9916, lng: 77.6046, date: '2025-11-20', status: 'Available', approved: 'Approved' },
      { id: 13, name: 'Aishwarya Sen', email: 'aishwarya.sen@example.com', age: 31, gender: 'Female', blood_group: 'B-', phone: '9876543213', city: 'Bangalore', lat: 12.9516, lng: 77.5746, date: null, status: 'Available', approved: 'Approved' },
      { id: 14, name: 'Alisha Patel', email: 'alisha.p@example.com', age: 29, gender: 'Female', blood_group: 'O+', phone: '9876543214', city: 'Bangalore', lat: 12.9726, lng: 77.5956, date: '2026-01-05', status: 'Available', approved: 'Approved' },
      { id: 15, name: 'Amit Kumar', email: 'amit.k@example.com', age: 42, gender: 'Male', blood_group: 'O-', phone: '9876543215', city: 'Bangalore', lat: 12.9706, lng: 77.5936, date: '2026-04-12', status: 'Unavailable', approved: 'Approved' },
      { id: 16, name: 'Ananya Desai', email: 'ananya.desai@example.com', age: 27, gender: 'Female', blood_group: 'AB+', phone: '9876543216', city: 'Bangalore', lat: 12.9756, lng: 77.6146, date: '2026-03-01', status: 'Available', approved: 'Approved' },
      { id: 17, name: 'Aniket Joshi', email: 'aniket.j@example.com', age: 33, gender: 'Male', blood_group: 'AB-', phone: '9876543217', city: 'Bangalore', lat: 12.9656, lng: 77.5646, date: null, status: 'Available', approved: 'Pending' },
      { id: 18, name: 'Anjali Nair', email: 'anjali.nair@example.com', age: 26, gender: 'Female', blood_group: 'A+', phone: '9876543218', city: 'Mumbai', lat: 19.0860, lng: 72.8777, date: '2026-03-10', status: 'Available', approved: 'Approved' },
      { id: 19, name: 'Arjun Reddy', email: 'arjun.reddy@example.com', age: 30, gender: 'Male', blood_group: 'A-', phone: '9876543219', city: 'Mumbai', lat: 19.0660, lng: 72.8677, date: '2026-05-22', status: 'Unavailable', approved: 'Approved' },
      { id: 20, name: 'Arvind Swamy', email: 'arvind.s@example.com', age: 45, gender: 'Male', blood_group: 'B+', phone: '9876543220', city: 'Mumbai', lat: 19.0960, lng: 72.8877, date: '2026-01-15', status: 'Available', approved: 'Approved' },
      { id: 21, name: 'Bhavana Gupta', email: 'bhavana.g@example.com', age: 23, gender: 'Female', blood_group: 'B-', phone: '9876543221', city: 'Mumbai', lat: 19.0560, lng: 72.8577, date: null, status: 'Available', approved: 'Approved' },
      { id: 22, name: 'Chaitanya Varma', email: 'chaitanya.v@example.com', age: 38, gender: 'Male', blood_group: 'O+', phone: '9876543222', city: 'Mumbai', lat: 19.0780, lng: 72.8797, date: '2026-02-28', status: 'Available', approved: 'Approved' },
      { id: 23, name: 'Deepak Hooda', email: 'deepak.h@example.com', age: 34, gender: 'Male', blood_group: 'O-', phone: '9876543223', city: 'Mumbai', lat: 19.0740, lng: 72.8757, date: '2026-05-01', status: 'Unavailable', approved: 'Approved' },
      { id: 24, name: 'Deepika Padukone', email: 'deepika.p@example.com', age: 29, gender: 'Female', blood_group: 'AB+', phone: '9876543224', city: 'Mumbai', lat: 19.0790, lng: 72.8977, date: '2026-03-15', status: 'Available', approved: 'Approved' },
      { id: 25, name: 'Devendra Fadnavis', email: 'dev.f@example.com', age: 52, gender: 'Male', blood_group: 'AB-', phone: '9876543225', city: 'Mumbai', lat: 19.0460, lng: 72.8377, date: '2025-10-10', status: 'Available', approved: 'Approved' },
      { id: 26, name: 'Divya Dutta', email: 'divya.d@example.com', age: 37, gender: 'Female', blood_group: 'A+', phone: '9876543226', city: 'Delhi', lat: 28.7141, lng: 77.1025, date: '2026-04-18', status: 'Unavailable', approved: 'Approved' },
      { id: 27, name: 'Ganesh Gaitonde', email: 'ganesh.g@example.com', age: 40, gender: 'Male', blood_group: 'A-', phone: '9876543227', city: 'Delhi', lat: 28.6941, lng: 77.0925, date: null, status: 'Available', approved: 'Approved' },
      { id: 28, name: 'Gaurav Kapoor', email: 'gaurav.k@example.com', age: 25, gender: 'Male', blood_group: 'B+', phone: '9876543228', city: 'Delhi', lat: 28.7241, lng: 77.1125, date: '2026-02-10', status: 'Available', approved: 'Approved' },
      { id: 29, name: 'Gayatri Devi', email: 'gayatri.d@example.com', age: 31, gender: 'Female', blood_group: 'B-', phone: '9876543229', city: 'Delhi', lat: 28.6841, lng: 77.0825, date: '2026-03-05', status: 'Available', approved: 'Approved' },
      { id: 30, name: 'Girish Karnad', email: 'girish.k@example.com', age: 58, gender: 'Male', blood_group: 'O+', phone: '9876543230', city: 'Delhi', lat: 28.7051, lng: 77.1035, date: '2026-01-20', status: 'Available', approved: 'Approved' },
      { id: 31, name: 'Harish Kalyan', email: 'harish.k@example.com', age: 28, gender: 'Male', blood_group: 'O-', phone: '9876543231', city: 'Delhi', lat: 28.7031, lng: 77.1015, date: '2026-05-15', status: 'Unavailable', approved: 'Approved' },
      { id: 32, name: 'Isha Talwar', email: 'isha.t@example.com', age: 27, gender: 'Female', blood_group: 'AB+', phone: '9876543232', city: 'Delhi', lat: 28.7091, lng: 77.1225, date: '2026-03-25', status: 'Available', approved: 'Approved' },
      { id: 33, name: 'Ishaan Khatter', email: 'ishaan.k@example.com', age: 22, gender: 'Male', blood_group: 'AB-', phone: '9876543233', city: 'Delhi', lat: 28.6741, lng: 77.0725, date: null, status: 'Available', approved: 'Pending' },
      { id: 34, name: 'Jaideep Ahlawat', email: 'jaideep.a@example.com', age: 43, gender: 'Male', blood_group: 'A+', phone: '9876543234', city: 'Chennai', lat: 13.0927, lng: 80.2707, date: '2026-03-12', status: 'Available', approved: 'Approved' },
      { id: 35, name: 'Jaspreet Bumrah', email: 'jaspreet.b@example.com', age: 32, gender: 'Male', blood_group: 'A-', phone: '9876543235', city: 'Chennai', lat: 13.0727, lng: 80.2607, date: '2026-04-30', status: 'Unavailable', approved: 'Approved' },
      { id: 36, name: 'Kajal Aggarwal', email: 'kajal.a@example.com', age: 28, gender: 'Female', blood_group: 'B+', phone: '9876543236', city: 'Chennai', lat: 13.1027, lng: 80.2807, date: null, status: 'Available', approved: 'Approved' },
      { id: 37, name: 'Karan Johar', email: 'karan.j@example.com', age: 49, gender: 'Male', blood_group: 'B-', phone: '9876543237', city: 'Chennai', lat: 13.0627, lng: 80.2507, date: '2025-12-05', status: 'Available', approved: 'Approved' },
      { id: 38, name: 'Karthik Sivakumar', email: 'karthik.s@example.com', age: 36, gender: 'Male', blood_group: 'O+', phone: '9876543238', city: 'Chennai', lat: 13.0847, lng: 80.2727, date: '2026-02-14', status: 'Available', approved: 'Approved' },
      { id: 39, name: 'Kavitha Ram', email: 'kavitha.r@example.com', age: 30, gender: 'Female', blood_group: 'O-', phone: '9876543239', city: 'Chennai', lat: 13.0807, lng: 80.2687, date: '2026-05-02', status: 'Unavailable', approved: 'Approved' },
      { id: 40, name: 'Kiran Bedi', email: 'kiran.b@example.com', age: 50, gender: 'Female', blood_group: 'AB+', phone: '9876543240', city: 'Chennai', lat: 13.0877, lng: 80.2907, date: '2026-01-30', status: 'Available', approved: 'Approved' },
      { id: 41, name: 'Kunal Kapoor', email: 'kunal.k@example.com', age: 41, gender: 'Male', blood_group: 'AB-', phone: '9876543241', city: 'Chennai', lat: 13.0527, lng: 80.2307, date: null, status: 'Available', approved: 'Approved' },
      { id: 42, name: 'Lokesh Kanagaraj', email: 'lokesh.k@example.com', age: 33, gender: 'Male', blood_group: 'A+', phone: '9876543242', city: 'Hyderabad', lat: 17.3950, lng: 78.4867, date: '2026-04-05', status: 'Unavailable', approved: 'Approved' },
      { id: 43, name: 'Madhavan Ranganathan', email: 'madhavan.r@example.com', age: 44, gender: 'Male', blood_group: 'A-', phone: '9876543243', city: 'Hyderabad', lat: 17.3750, lng: 78.4767, date: null, status: 'Available', approved: 'Approved' },
      { id: 44, name: 'Manish Malhotra', email: 'manish.m@example.com', age: 46, gender: 'Male', blood_group: 'B+', phone: '9876543244', city: 'Hyderabad', lat: 17.4050, lng: 78.4967, date: '2026-03-08', status: 'Available', approved: 'Approved' },
      { id: 45, name: 'Manoj Bajpayee', email: 'manoj.b@example.com', age: 51, gender: 'Male', blood_group: 'B-', phone: '9876543245', city: 'Hyderabad', lat: 17.3650, lng: 78.4567, date: '2026-01-20', status: 'Available', approved: 'Approved' },
      { id: 46, name: 'Meera Jasmine', email: 'meera.j@example.com', age: 29, gender: 'Female', blood_group: 'O+', phone: '9876543246', city: 'Hyderabad', lat: 17.3870, lng: 78.4887, date: '2026-02-25', status: 'Available', approved: 'Approved' },
      { id: 47, name: 'Mithali Raj', email: 'mithali.r@example.com', age: 33, gender: 'Female', blood_group: 'O-', phone: '9876543247', city: 'Hyderabad', lat: 17.3830, lng: 78.4847, date: '2026-05-18', status: 'Unavailable', approved: 'Approved' },
      { id: 48, name: 'Nagarjuna Akkineni', email: 'nagarjuna.a@example.com', age: 56, gender: 'Male', blood_group: 'AB+', phone: '9876543248', city: 'Hyderabad', lat: 17.3900, lng: 78.5067, date: '2026-03-01', status: 'Available', approved: 'Approved' },
      { id: 49, name: 'Nani Bellamkonda', email: 'nani.b@example.com', age: 39, gender: 'Male', blood_group: 'AB-', phone: '9876543249', city: 'Hyderabad', lat: 17.3550, lng: 78.4467, date: null, status: 'Available', approved: 'Rejected' },
      { id: 50, name: 'Naveen Polishetty', email: 'naveen.p@example.com', age: 31, gender: 'Male', blood_group: 'A+', phone: '9876543250', city: 'Pune', lat: 18.5204, lng: 73.8567, date: '2026-03-22', status: 'Available', approved: 'Approved' },
      { id: 51, name: 'Nayanthara Kurian', email: 'nayanthara.k@example.com', age: 35, gender: 'Female', blood_group: 'A-', phone: '9876543251', city: 'Pune', lat: 18.5104, lng: 73.8467, date: '2026-05-12', status: 'Unavailable', approved: 'Approved' },
      { id: 52, name: 'Neeraj Chopra', email: 'neeraj.c@example.com', age: 28, gender: 'Male', blood_group: 'B+', phone: '9876543252', city: 'Pune', lat: 18.5304, lng: 73.8667, date: '2026-02-18', status: 'Available', approved: 'Approved' },
      { id: 53, name: 'Nikhil Siddharth', email: 'nikhil.s@example.com', age: 33, gender: 'Male', blood_group: 'B-', phone: '9876543253', city: 'Pune', lat: 18.5004, lng: 73.8367, date: null, status: 'Available', approved: 'Approved' },
      { id: 54, name: 'Nisha Kothari', email: 'nisha.k@example.com', age: 25, gender: 'Female', blood_group: 'O+', phone: '9876543254', city: 'Pune', lat: 18.5224, lng: 73.8587, date: '2026-01-30', status: 'Available', approved: 'Approved' },
      { id: 55, name: 'Nitin Gadkari', email: 'nitin.g@example.com', age: 55, gender: 'Male', blood_group: 'O-', phone: '9876543255', city: 'Pune', lat: 18.5184, lng: 73.8547, date: '2026-04-20', status: 'Unavailable', approved: 'Approved' },
      { id: 56, name: 'Pankaj Tripathi', email: 'pankaj.t@example.com', age: 44, gender: 'Male', blood_group: 'AB+', phone: '9876543256', city: 'Pune', lat: 18.5254, lng: 73.8767, date: '2026-03-11', status: 'Available', approved: 'Approved' },
      { id: 57, name: 'Parvathy Thiruvothu', email: 'parvathy.t@example.com', age: 36, gender: 'Female', blood_group: 'AB-', phone: '9876543257', city: 'Pune', lat: 18.4904, lng: 73.8167, date: null, status: 'Available', approved: 'Approved' },
      { id: 58, name: 'Prabhas Raju', email: 'prabhas.r@example.com', age: 47, gender: 'Male', blood_group: 'A+', phone: '9876543258', city: 'Kolkata', lat: 22.5826, lng: 88.3639, date: '2026-04-01', status: 'Unavailable', approved: 'Approved' },
      { id: 59, name: 'Pranitha Subhash', email: 'pranitha.s@example.com', age: 28, gender: 'Female', blood_group: 'A-', phone: '9876543259', city: 'Kolkata', lat: 22.5626, lng: 88.3539, date: null, status: 'Available', approved: 'Approved' },
      { id: 60, name: 'Prithvi Raj', email: 'prithvi.r@example.com', age: 42, gender: 'Male', blood_group: 'B+', phone: '9876543260', city: 'Kolkata', lat: 22.5926, lng: 88.3739, date: '2026-02-10', status: 'Available', approved: 'Approved' },
      { id: 61, name: 'Radhika Apte', email: 'radhika.apte@example.com', age: 38, gender: 'Female', blood_group: 'B-', phone: '9876543261', city: 'Kolkata', lat: 22.5526, lng: 88.3439, date: '2026-01-15', status: 'Available', approved: 'Approved' },
      { id: 62, name: 'Rahul Dravid', email: 'rahul.d@example.com', age: 53, gender: 'Male', blood_group: 'O+', phone: '9876543262', city: 'Kolkata', lat: 22.5746, lng: 88.3659, date: '2026-03-05', status: 'Available', approved: 'Approved' },
      { id: 63, name: 'Rajkummar Rao', email: 'rajkummar.r@example.com', age: 32, gender: 'Male', blood_group: 'O-', phone: '9876543263', city: 'Kolkata', lat: 22.5706, lng: 88.3619, date: '2026-05-15', status: 'Unavailable', approved: 'Approved' },
      { id: 64, name: 'Ram Charan', email: 'ram.charan@example.com', age: 40, gender: 'Male', blood_group: 'AB+', phone: '9876543264', city: 'Kolkata', lat: 22.5776, lng: 88.3839, date: '2026-02-28', status: 'Available', approved: 'Approved' },
      { id: 65, name: 'Rashmika Mandanna', email: 'rashmika.m@example.com', age: 30, gender: 'Female', blood_group: 'AB-', phone: '9876543265', city: 'Kolkata', lat: 22.5426, lng: 88.3239, date: null, status: 'Available', approved: 'Approved' },
      { id: 66, name: 'Raveena Tandon', email: 'raveena.t@example.com', age: 49, gender: 'Female', blood_group: 'A+', phone: '9876543266', city: 'Ahmedabad', lat: 23.0328, lng: 72.5796, date: '2026-04-10', status: 'Unavailable', approved: 'Approved' },
      { id: 67, name: 'Rishabh Pant', email: 'rishabh.p@example.com', age: 26, gender: 'Male', blood_group: 'A-', phone: '9876543267', city: 'Ahmedabad', lat: 23.0128, lng: 72.5696, date: null, status: 'Available', approved: 'Approved' },
      { id: 68, name: 'Rohan Bopanna', email: 'rohan.b@example.com', age: 52, gender: 'Male', blood_group: 'B+', phone: '9876543268', city: 'Ahmedabad', lat: 23.0428, lng: 72.5896, date: '2026-02-14', status: 'Available', approved: 'Approved' },
      { id: 69, name: 'Sai Pallavi', email: 'sai.pallavi@example.com', age: 29, gender: 'Female', blood_group: 'B-', phone: '9876543269', city: 'Ahmedabad', lat: 23.0028, lng: 72.5596, date: '2026-01-20', status: 'Available', approved: 'Approved' },
      { id: 70, name: 'Samantha Ruth', email: 'samantha.r@example.com', age: 37, gender: 'Female', blood_group: 'O+', phone: '9876543270', city: 'Ahmedabad', lat: 23.0248, lng: 72.5816, date: '2026-03-10', status: 'Available', approved: 'Approved' },
      { id: 71, name: 'Sanjay Dutt', email: 'sanjay.d@example.com', age: 48, gender: 'Male', blood_group: 'O-', phone: '9876543271', city: 'Ahmedabad', lat: 23.0208, lng: 72.5776, date: '2026-05-20', status: 'Unavailable', approved: 'Approved' },
      { id: 72, name: 'Shreya Ghoshal', email: 'shreya.g@example.com', age: 33, gender: 'Female', blood_group: 'AB+', phone: '9876543272', city: 'Ahmedabad', lat: 23.0378, lng: 72.5996, date: '2026-03-15', status: 'Available', approved: 'Approved' },
      { id: 73, name: 'Siddharth Narayan', email: 'siddharth.n@example.com', age: 41, gender: 'Male', blood_group: 'AB-', phone: '9876543273', city: 'Ahmedabad', lat: 22.9928, lng: 72.5396, date: null, status: 'Available', approved: 'Approved' },
      { id: 74, name: 'Sonam Kapoor', email: 'sonam.k@example.com', age: 34, gender: 'Female', blood_group: 'A+', phone: '9876543274', city: 'Jaipur', lat: 26.9220, lng: 75.7873, date: '2026-04-15', status: 'Unavailable', approved: 'Approved' },
      { id: 75, name: 'Srinivas Mohan', email: 'srinivas.m@example.com', age: 45, gender: 'Male', blood_group: 'A-', phone: '9876543275', city: 'Jaipur', lat: 26.9020, lng: 75.7773, date: null, status: 'Available', approved: 'Approved' },
      { id: 76, name: 'Surya Sivakumar', email: 'surya.s@example.com', age: 48, gender: 'Male', blood_group: 'B+', phone: '9876543276', city: 'Jaipur', lat: 26.9320, lng: 75.7973, date: '2026-02-20', status: 'Available', approved: 'Approved' },
      { id: 77, name: 'Taapsee Pannu', email: 'taapsee.p@example.com', age: 32, gender: 'Female', blood_group: 'B-', phone: '9876543277', city: 'Jaipur', lat: 26.8920, lng: 75.7673, date: '2026-01-25', status: 'Available', approved: 'Approved' },
      { id: 78, name: 'Tamannaah Bhatia', email: 'tamannaah.b@example.com', age: 30, gender: 'Female', blood_group: 'O+', phone: '9876543278', city: 'Jaipur', lat: 26.9140, lng: 75.7893, date: '2026-03-05', status: 'Available', approved: 'Approved' },
      { id: 79, name: 'Trisha Krishnan', email: 'trisha.k@example.com', age: 39, gender: 'Female', blood_group: 'O-', phone: '9876543279', city: 'Jaipur', lat: 26.9100, lng: 75.7853, date: '2026-05-18', status: 'Unavailable', approved: 'Approved' },
      { id: 80, name: 'Vijay Chandrasekhar', email: 'vijay.c@example.com', age: 50, gender: 'Male', blood_group: 'AB+', phone: '9876543280', city: 'Jaipur', lat: 26.9270, lng: 75.8073, date: '2026-03-10', status: 'Available', approved: 'Approved' },
      { id: 81, name: 'Vikram Kennedy', email: 'vikram.k@example.com', age: 46, gender: 'Male', blood_group: 'AB-', phone: '9876543281', city: 'Jaipur', lat: 26.8820, lng: 75.7473, date: null, status: 'Available', approved: 'Pending' },
      { id: 82, name: 'Yash Gowda', email: 'yash.g@example.com', age: 38, gender: 'Male', blood_group: 'A+', phone: '9876543282', city: 'Lucknow', lat: 26.8467, lng: 80.9462, date: '2026-04-22', status: 'Unavailable', approved: 'Approved' },
      { id: 83, name: 'Yuvraj Singh', email: 'yuvraj.s@example.com', age: 44, gender: 'Male', blood_group: 'B+', phone: '9876543283', city: 'Lucknow', lat: 26.8567, lng: 80.9562, date: '2026-02-28', status: 'Available', approved: 'Approved' },
      { id: 84, name: 'Michael Smith', email: 'michael.s@example.com', age: 34, gender: 'Male', blood_group: 'A+', phone: '2125550144', city: 'New York', lat: 40.7228, lng: -74.0060, date: '2026-02-15', status: 'Available', approved: 'Approved' },
      { id: 85, name: 'Emily Johnson', email: 'emily.j@example.com', age: 29, gender: 'Female', blood_group: 'A-', phone: '2125550145', city: 'New York', lat: 40.7028, lng: -74.0160, date: '2026-05-10', status: 'Unavailable', approved: 'Approved' },
      { id: 86, name: 'James Williams', email: 'james.w@example.com', age: 39, gender: 'Male', blood_group: 'B+', phone: '2125550146', city: 'New York', lat: 40.7328, lng: -73.9960, date: '2025-11-20', status: 'Available', approved: 'Approved' },
      { id: 87, name: 'Olivia Brown', email: 'olivia.b@example.com', age: 31, gender: 'Female', blood_group: 'B-', phone: '2125550147', city: 'New York', lat: 40.6928, lng: -74.0260, date: null, status: 'Available', approved: 'Approved' },
      { id: 88, name: 'David Jones', email: 'david.j@example.com', age: 44, gender: 'Male', blood_group: 'O+', phone: '2125550148', city: 'New York', lat: 40.7138, lng: -74.0050, date: '2026-01-05', status: 'Available', approved: 'Approved' },
      { id: 89, name: 'Sophia Garcia', email: 'sophia.g@example.com', age: 25, gender: 'Female', blood_group: 'O-', phone: '2125550149', city: 'New York', lat: 40.7118, lng: -74.0070, date: '2026-04-12', status: 'Unavailable', approved: 'Approved' },
      { id: 90, name: 'Robert Miller', email: 'robert.m@example.com', age: 52, gender: 'Male', blood_group: 'AB+', phone: '2125550150', city: 'New York', lat: 40.7178, lng: -73.9860, date: '2026-03-01', status: 'Available', approved: 'Approved' },
      { id: 91, name: 'Isabella Davis', email: 'isabella.d@example.com', age: 23, gender: 'Female', blood_group: 'AB-', phone: '2125550151', city: 'New York', lat: 40.7078, lng: -74.0260, date: null, status: 'Available', approved: 'Pending' },
      { id: 92, name: 'William Rodriguez', email: 'william.r@example.com', age: 36, gender: 'Male', blood_group: 'A+', phone: '6175550170', city: 'Boston', lat: 42.3701, lng: -71.0589, date: '2026-03-10', status: 'Available', approved: 'Approved' },
      { id: 93, name: 'Mia Martinez', email: 'mia.m@example.com', age: 28, gender: 'Female', blood_group: 'A-', phone: '6175550171', city: 'Boston', lat: 42.3501, lng: -71.0489, date: '2026-05-22', status: 'Unavailable', approved: 'Approved' },
      { id: 94, name: 'Thomas Hernandez', email: 'thomas.h@example.com', age: 45, gender: 'Male', blood_group: 'B+', phone: '6175550172', city: 'Boston', lat: 42.3801, lng: -71.0689, date: '2026-01-15', status: 'Available', approved: 'Approved' },
      { id: 95, name: 'Charlotte Lopez', email: 'charlotte.l@example.com', age: 30, gender: 'Female', blood_group: 'B-', phone: '6175550173', city: 'Boston', lat: 42.3401, lng: -71.0389, date: null, status: 'Available', approved: 'Approved' },
      { id: 96, name: 'Danny DeVito', email: 'danny.d@example.com', age: 55, gender: 'Male', blood_group: 'O+', phone: '6175550174', city: 'Boston', lat: 42.3621, lng: -71.0569, date: '2026-02-28', status: 'Available', approved: 'Approved' },
      { id: 97, name: 'Amelia Gonzalez', email: 'amelia.g@example.com', age: 27, gender: 'Female', blood_group: 'O-', phone: '6175550175', city: 'Boston', lat: 42.3581, lng: -71.0609, date: '2026-05-01', status: 'Unavailable', approved: 'Approved' },
      { id: 98, name: 'Richard Wilson', email: 'richard.w@example.com', age: 48, gender: 'Male', blood_group: 'AB+', phone: '6175550176', city: 'Boston', lat: 42.3651, lng: -71.0789, date: '2026-03-15', status: 'Available', approved: 'Approved' },
      { id: 99, name: 'Harper Anderson', email: 'harper.a@example.com', age: 24, gender: 'Female', blood_group: 'AB-', phone: '6175550177', city: 'Boston', lat: 42.3301, lng: -71.0189, date: '2025-10-10', status: 'Available', approved: 'Approved' },
      { id: 100, name: 'Joseph Thomas', email: 'joseph.t@example.com', age: 42, gender: 'Male', blood_group: 'A+', phone: '2135550180', city: 'Los Angeles', lat: 34.0622, lng: -118.2437, date: '2026-04-18', status: 'Unavailable', approved: 'Approved' },
      { id: 101, name: 'Evelyn Taylor', email: 'evelyn.t@example.com', age: 33, gender: 'Female', blood_group: 'A-', phone: '2135550181', city: 'Los Angeles', lat: 34.0422, lng: -118.2337, date: null, status: 'Available', approved: 'Approved' },
      { id: 102, name: 'Charles Moore', email: 'charles.m@example.com', age: 58, gender: 'Male', blood_group: 'B+', phone: '2135550182', city: 'Los Angeles', lat: 34.0722, lng: -118.2537, date: '2026-02-10', status: 'Available', approved: 'Approved' },
      { id: 103, name: 'Abigail Martin', email: 'abigail.m@example.com', age: 31, gender: 'Female', blood_group: 'B-', phone: '2135550183', city: 'Los Angeles', lat: 34.0322, lng: -118.2237, date: '2026-03-05', status: 'Available', approved: 'Approved' },
      { id: 104, name: 'Christopher Jackson', email: 'chris.j@example.com', age: 38, gender: 'Male', blood_group: 'O+', phone: '2135550184', city: 'Los Angeles', lat: 34.0532, lng: -118.2427, date: '2026-01-20', status: 'Available', approved: 'Approved' },
      { id: 105, name: 'Emily White', email: 'emily.w@example.com', age: 30, gender: 'Female', blood_group: 'O-', phone: '2135550185', city: 'Los Angeles', lat: 34.0512, lng: -118.2447, date: '2026-05-15', status: 'Unavailable', approved: 'Approved' },
      { id: 106, name: 'Daniel Harris', email: 'daniel.h@example.com', age: 40, gender: 'Male', blood_group: 'AB+', phone: '2135550186', city: 'Los Angeles', lat: 34.0572, lng: -118.2637, date: '2026-03-25', status: 'Available', approved: 'Approved' },
      { id: 107, name: 'Elizabeth Martin', email: 'elizabeth.m@example.com', age: 29, gender: 'Female', blood_group: 'AB-', phone: '2135550187', city: 'Los Angeles', lat: 34.0222, lng: -118.2137, date: null, status: 'Available', approved: 'Pending' },
      { id: 108, name: 'Matthew Thompson', email: 'matthew.t@example.com', age: 35, gender: 'Male', blood_group: 'A+', phone: '9876543284', city: 'Lucknow', lat: 26.8367, lng: 80.9362, date: '2026-03-12', status: 'Available', approved: 'Approved' },
      { id: 109, name: 'Sofia Martinez', email: 'sofia.m@example.com', age: 27, gender: 'Female', blood_group: 'B+', phone: '9876543285', city: 'Lucknow', lat: 26.8667, lng: 80.9662, date: '2026-04-30', status: 'Unavailable', approved: 'Approved' }
    ];

    // Seed 100 Donors (Users and Donors records)
    // Salted password: 'password123'
    const passwordHash = '$2a$10$gP.RlhYI2d4.N1G6GfGk3O7oP/gE4yP1R.h4c.J8h/yF8zN.h.v6q';

    for (const donor of donorsData) {
      // Insert User
      await sqliteQueryRun(
        'INSERT INTO Users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
        [donor.id, donor.name, donor.email, passwordHash, 'donor']
      );

      // Insert Donor Profile
      await sqliteQueryRun(
        `INSERT INTO Donors 
         (user_id, age, gender, blood_group, phone, city, latitude, longitude, last_donation_date, availability_status, approved_status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          donor.id,
          donor.age,
          donor.gender,
          donor.blood_group,
          donor.phone,
          donor.city,
          donor.lat,
          donor.lng,
          donor.date,
          donor.status,
          donor.approved
        ]
      );
    }

    // Seed Blood Requests
    await sqliteQueryRun("INSERT INTO BloodRequests (id, user_id, patient_name, blood_group, hospital_name, city, phone, required_date, urgency, status, message) VALUES (1, 2, 'Emily Smith', 'A+', 'City General Hospital', 'New York', '212-555-0199', '2026-06-30', 'Critical', 'Pending', 'Urgent bypass surgery requirement. Please contact ASAP.')");
    await sqliteQueryRun("INSERT INTO BloodRequests (id, user_id, patient_name, blood_group, hospital_name, city, phone, required_date, urgency, status, message) VALUES (2, 3, 'Karan Sharma', 'B+', 'Lilavati Hospital', 'Mumbai', '9988776655', '2026-07-02', 'Urgent', 'Pending', 'Platelet count dropping due to severe dengue.')");
    await sqliteQueryRun("INSERT INTO BloodRequests (id, user_id, patient_name, blood_group, hospital_name, city, phone, required_date, urgency, status, message) VALUES (3, 4, 'John Connor', 'O-', 'Fortis Memorial Research Institute', 'Delhi', '9898989898', '2026-06-28', 'Critical', 'Pending', 'Accident emergency case. Need O negative donor.')");
    await sqliteQueryRun("INSERT INTO BloodRequests (id, user_id, patient_name, blood_group, hospital_name, city, phone, required_date, urgency, status, message) VALUES (4, 2, 'Alice Johnson', 'AB+', 'St. Jude Research Center', 'Boston', '617-555-0122', '2026-07-15', 'Normal', 'Fulfilled', 'Scheduled surgery, matching donor found and blood received.')");

    // Seed Search History
    await sqliteQueryRun("INSERT INTO SearchHistory (user_id, blood_group, city) VALUES (2, 'A+', 'New York')");
    await sqliteQueryRun("INSERT INTO SearchHistory (user_id, blood_group, city) VALUES (2, 'O-', 'New York')");
    await sqliteQueryRun("INSERT INTO SearchHistory (user_id, blood_group, city) VALUES (3, 'B+', 'Mumbai')");
    await sqliteQueryRun("INSERT INTO SearchHistory (user_id, blood_group, city) VALUES (NULL, 'O-', 'Delhi')");
    await sqliteQueryRun("INSERT INTO SearchHistory (user_id, blood_group, city) VALUES (NULL, 'AB+', 'Bangalore')");

    console.log('SQLite fallback database seeded successfully with 100 records!');
  } catch (err) {
    console.error('Error seeding SQLite database:', err.message);
  }
}

module.exports = {
  query,
  initDatabase,
  isSQLite: () => isSQLite
};
