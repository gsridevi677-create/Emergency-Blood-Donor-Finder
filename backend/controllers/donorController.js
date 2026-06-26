const db = require('../config/db');

// City center base coordinates for distance calculations
const cityCenters = {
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

// Haversine formula to compute distance in km between two lat/lng coordinates
function getHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // distance in km
}

// @desc    Search donors with filters (Blood group, city, availability, nearby radius)
// @route   GET /api/donors
// @access  Public
const searchDonors = async (req, res) => {
  const { bloodGroup, city, availability, radius, userLatitude, userLongitude } = req.query;

  try {
    // 1. Build database query dynamically
    let queryStr = `
      SELECT d.*, u.name, u.email 
      FROM Donors d
      INNER JOIN Users u ON d.user_id = u.id
      WHERE d.approved_status = 'Approved'
    `;
    const queryParams = [];

    if (bloodGroup) {
      queryStr += ' AND d.blood_group = ?';
      queryParams.push(bloodGroup);
    }

    if (city) {
      queryStr += ' AND LOWER(d.city) = LOWER(?)';
      queryParams.push(city.trim());
    }

    if (availability) {
      queryStr += ' AND d.availability_status = ?';
      queryParams.push(availability);
    }

    const donors = await db.query(queryStr, queryParams);

    // 2. Log in Search History for statistics (if bloodGroup or city is searched)
    if (bloodGroup || city) {
      let loggedInUserId = null;
      // If authorization header exists and is valid, associate user id
      if (req.headers.authorization) {
        try {
          const jwt = require('jsonwebtoken');
          const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey12345!@#$';
          const token = req.headers.authorization.split(' ')[1];
          const decoded = jwt.verify(token, JWT_SECRET);
          loggedInUserId = decoded.id;
        } catch (e) {
          // Ignore token parsing error, treat as guest search
        }
      }

      await db.query(
        'INSERT INTO SearchHistory (user_id, blood_group, city) VALUES (?, ?, ?)',
        [loggedInUserId, bloodGroup || 'Any', city || 'Any']
      );
    }

    // 3. Nearby Distance Calculation (Haversine Filter in Node.js)
    let processedDonors = donors.map((d) => {
      // Convert decimal fields from DB to floats
      d.latitude = parseFloat(d.latitude);
      d.longitude = parseFloat(d.longitude);
      return d;
    });

    if (radius && (city || (userLatitude && userLongitude))) {
      const searchRadius = parseFloat(radius);
      let targetLat = null;
      let targetLng = null;

      if (userLatitude && userLongitude) {
        targetLat = parseFloat(userLatitude);
        targetLng = parseFloat(userLongitude);
      } else if (city) {
        const normCity = city.trim().toLowerCase();
        if (cityCenters[normCity]) {
          targetLat = cityCenters[normCity].lat;
          targetLng = cityCenters[normCity].lng;
        }
      }

      if (targetLat !== null && targetLng !== null) {
        processedDonors = processedDonors
          .map((donor) => {
            const distance = getHaversineDistance(
              targetLat,
              targetLng,
              donor.latitude,
              donor.longitude
            );
            return { ...donor, distance: parseFloat(distance.toFixed(2)) };
          })
          .filter((donor) => donor.distance <= searchRadius)
          .sort((a, b) => a.distance - b.distance); // sort closest first
      }
    }

    res.json(processedDonors);
  } catch (err) {
    console.error('Error searching donors:', err);
    res.status(500).json({ message: 'Server error searching donors', error: err.message });
  }
};

// @desc    Get donor profile by ID
// @route   GET /api/donors/:id
// @access  Public
const getDonorById = async (req, res) => {
  const donorId = req.params.id;

  try {
    const queryStr = `
      SELECT d.*, u.name, u.email 
      FROM Donors d
      INNER JOIN Users u ON d.user_id = u.id
      WHERE d.id = ?
    `;
    const results = await db.query(queryStr, [donorId]);

    if (results.length === 0) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    const donor = results[0];
    donor.latitude = parseFloat(donor.latitude);
    donor.longitude = parseFloat(donor.longitude);

    res.json(donor);
  } catch (err) {
    console.error('Error fetching donor profile:', err);
    res.status(500).json({ message: 'Server error fetching donor details', error: err.message });
  }
};

// @desc    Update donor availability & last donation date
// @route   PUT /api/donors/status
// @access  Private (Donor role only)
const updateDonorStatus = async (req, res) => {
  const { availabilityStatus, lastDonationDate } = req.body;

  if (!availabilityStatus) {
    return res.status(400).json({ message: 'Availability status is required' });
  }

  try {
    // Verify user is actually a donor
    if (req.user.role !== 'donor') {
      return res.status(403).json({ message: 'Access denied. Donor profile required.' });
    }

    const results = await db.query('SELECT id FROM Donors WHERE user_id = ?', [req.user.id]);
    if (results.length === 0) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    const donorId = results[0].id;

    // Update donor status
    await db.query(
      `UPDATE Donors 
       SET availability_status = ?, last_donation_date = ? 
       WHERE id = ?`,
      [availabilityStatus, lastDonationDate || null, donorId]
    );

    res.json({
      message: 'Donor status updated successfully',
      availabilityStatus,
      lastDonationDate
    });
  } catch (err) {
    console.error('Error updating donor status:', err);
    res.status(500).json({ message: 'Server error updating donor status', error: err.message });
  }
};

module.exports = {
  searchDonors,
  getDonorById,
  updateDonorStatus
};
