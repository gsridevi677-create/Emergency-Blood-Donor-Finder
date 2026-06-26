const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./config/db');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend API requests
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());

// Initialize Database connection (MySQL or SQLite fallback)
initDatabase().then(() => {
  console.log('Database initialized successfully.');
}).catch((err) => {
  console.error('Critical: Database initialization failed:', err);
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/donors', require('./routes/donorRoutes'));
app.use('/api/requests', require('./routes/requestRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Serve Frontend Static Files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Handle Fallback page routing (redirect all non-API paths to home index.html or relative frontend files)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`======================================================`);
  console.log(`🚀 Emergency Blood Donor Finder API Running on Port: ${PORT}`);
  console.log(`📂 Serving Frontend from: ${path.join(__dirname, '..', 'frontend')}`);
  console.log(`🌐 Local URL: http://localhost:${PORT}`);
  console.log(`======================================================`);
});
