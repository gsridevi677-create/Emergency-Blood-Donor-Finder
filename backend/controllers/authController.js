const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey12345!@#$';

// Coordinates mapping for major cities
const cityCoordinates = {
  'new york': { lat: 40.7128, lng: -74.0060 },
  'boston': { lat: 42.3601, lng: -71.0589 },
  'los angeles': { lat: 34.0522, lng: -118.2437 },
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'mumbai': { lat: 19.0760, lng: 72.8777 },
  'delhi': { lat: 28.7041, lng: 77.1025 },
  'chennai': { lat: 13.0827, lng: 80.2707 },
  'hyderabad': { lat: 17.3850, lng: 78.4867 },
  'pune': { lat: 18.5204, lng: 73.8567 },
  'kolkata': { lat: 22.5826, lng: 88.3639 },
  'ahmedabad': { lat: 23.0328, lng: 72.5796 },
  'jaipur': { lat: 26.9220, lng: 75.7873 },
  'lucknow': { lat: 26.8467, lng: 80.9462 }
};

function getCityCoordinates(cityName) {
  const normCity = cityName.trim().toLowerCase();
  if (cityCoordinates[normCity]) {
    // Add small random perturbation to simulate nearby addresses
    return {
      lat: cityCoordinates[normCity].lat + (Math.random() - 0.5) * 0.04,
      lng: cityCoordinates[normCity].lng + (Math.random() - 0.5) * 0.04
    };
  }
  // Fallback to random coordinates
  return {
    lat: 20.0 + (Math.random() - 0.5) * 10,
    lng: 78.0 + (Math.random() - 0.5) * 10
  };
}

// Generate JWT token
const generateToken = (id, email, role) => {
  return jwt.sign({ id, email, role }, JWT_SECRET, {
    expiresIn: '30d'
  });
};

// @desc    Register a new Recipient user
// @route   POST /api/auth/register-recipient
// @access  Public
const registerRecipient = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email and password' });
  }

  try {
    // Check if user already exists
    const users = await db.query('SELECT * FROM Users WHERE email = ?', [email]);
    if (users.length > 0) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Encrypt password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user
    const result = await db.query(
      'INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'recipient']
    );

    const userId = result.insertId;

    res.status(201).json({
      token: generateToken(userId, email, 'recipient'),
      user: {
        id: userId,
        name,
        email,
        role: 'recipient'
      }
    });
  } catch (err) {
    console.error('Error in registerRecipient:', err);
    res.status(500).json({ message: 'Server error during registration', error: err.message });
  }
};

// @desc    Register a new Donor user
// @route   POST /api/auth/register-donor
// @access  Public
const registerDonor = async (req, res) => {
  const {
    name,
    email,
    password,
    age,
    gender,
    bloodGroup,
    phone,
    city,
    lastDonationDate
  } = req.body;

  if (
    !name ||
    !email ||
    !password ||
    !age ||
    !gender ||
    !bloodGroup ||
    !phone ||
    !city
  ) {
    return res.status(400).json({ message: 'Please fill in all required fields' });
  }

  try {
    // Check if user already exists
    const users = await db.query('SELECT * FROM Users WHERE email = ?', [email]);
    if (users.length > 0) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Encrypt password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user record first
    const userResult = await db.query(
      'INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'donor']
    );

    const userId = userResult.insertId;

    // Get coordinates for city
    const coords = getCityCoordinates(city);

    // Insert donor profile (starts as Pending admin approval)
    await db.query(
      `INSERT INTO Donors 
       (user_id, age, gender, blood_group, phone, city, latitude, longitude, last_donation_date, availability_status, approved_status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available', 'Pending')`,
      [
        userId,
        parseInt(age),
        gender,
        bloodGroup,
        phone,
        city,
        coords.lat,
        coords.lng,
        lastDonationDate || null
      ]
    );

    res.status(201).json({
      token: generateToken(userId, email, 'donor'),
      user: {
        id: userId,
        name,
        email,
        role: 'donor'
      },
      message: 'Donor account created successfully. Profile pending admin approval.'
    });
  } catch (err) {
    console.error('Error in registerDonor:', err);
    res.status(500).json({ message: 'Server error during donor registration', error: err.message });
  }
};

// @desc    Log in a user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    // Check user exists
    const users = await db.query('SELECT * FROM Users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = users[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      token: generateToken(user.id, user.email, user.role),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Error in login:', err);
    res.status(500).json({ message: 'Server error during login', error: err.message });
  }
};

// @desc    Get logged in user details
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const users = await db.query('SELECT id, name, email, role, created_at FROM Users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = users[0];

    if (user.role === 'donor') {
      const donors = await db.query('SELECT * FROM Donors WHERE user_id = ?', [user.id]);
      if (donors.length > 0) {
        user.donorProfile = donors[0];
      }
    }

    res.json(user);
  } catch (err) {
    console.error('Error in getMe:', err);
    res.status(500).json({ message: 'Server error fetching user details', error: err.message });
  }
};

module.exports = {
  registerRecipient,
  registerDonor,
  login,
  getMe
};
