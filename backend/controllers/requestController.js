const db = require('../config/db');
const { sendSimulatedEmail } = require('../utils/emailSimulator');

// @desc    Submit a new emergency blood request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res) => {
  const {
    patientName,
    bloodGroup,
    hospitalName,
    city,
    phone,
    requiredDate,
    urgency,
    message
  } = req.body;

  if (!patientName || !bloodGroup || !hospitalName || !city || !phone || !requiredDate) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    // Insert request
    const result = await db.query(
      `INSERT INTO BloodRequests 
       (user_id, patient_name, blood_group, hospital_name, city, phone, required_date, urgency, status, message) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`,
      [
        req.user.id,
        patientName,
        bloodGroup,
        hospitalName,
        city,
        phone,
        requiredDate,
        urgency || 'Normal',
        message || null
      ]
    );

    const requestId = result.insertId;

    // SIMULATE EMAIL NOTIFICATIONS
    // Find all approved, available donors matching the blood group and city
    const matchingDonors = await db.query(
      `SELECT d.*, u.name, u.email 
       FROM Donors d
       INNER JOIN Users u ON d.user_id = u.id
       WHERE d.approved_status = 'Approved' 
         AND d.availability_status = 'Available'
         AND d.blood_group = ? 
         AND LOWER(d.city) = LOWER(?)`,
      [bloodGroup, city.trim()]
    );

    const emailsSent = [];

    // Trigger simulated emails
    for (const donor of matchingDonors) {
      const subject = `🩸 URGENT: Blood Request for ${bloodGroup} in ${city}`;
      const emailBody = `
        <h3>Emergency Blood Donation Alert</h3>
        <p>Dear ${donor.name},</p>
        <p>A critical blood request has been posted that matches your blood group and location.</p>
        <ul>
          <li><strong>Patient:</strong> ${patientName}</li>
          <li><strong>Blood Group Required:</strong> ${bloodGroup}</li>
          <li><strong>Hospital:</strong> ${hospitalName}, ${city}</li>
          <li><strong>Urgency Level:</strong> ${urgency || 'Normal'}</li>
          <li><strong>Required By:</strong> ${requiredDate}</li>
          <li><strong>Contact:</strong> ${phone}</li>
        </ul>
        <p><em>"${message || 'No additional message provided.'}"</em></p>
        <p>Please contact the recipient immediately if you are able to donate. Lives are saved when we stand together.</p>
        <hr>
        <p>Emergency Blood Donor Finder App</p>
      `;

      const log = sendSimulatedEmail(donor.email, subject, emailBody);
      emailsSent.push({ donorName: donor.name, email: donor.email, logId: log.id });
    }

    res.status(201).json({
      message: 'Emergency request submitted successfully.',
      requestId,
      notifiedDonorsCount: matchingDonors.length,
      simulatedNotifications: emailsSent
    });
  } catch (err) {
    console.error('Error submitting blood request:', err);
    res.status(500).json({ message: 'Server error submitting blood request', error: err.message });
  }
};

// @desc    Get blood requests with filters
// @route   GET /api/requests
// @access  Public
const getRequests = async (req, res) => {
  const { bloodGroup, city, urgency, userId } = req.query;

  try {
    let queryStr = `
      SELECT r.*, u.name as requester_name, u.email as requester_email 
      FROM BloodRequests r
      INNER JOIN Users u ON r.user_id = u.id
      WHERE 1=1
    `;
    const queryParams = [];

    if (bloodGroup) {
      queryStr += ' AND r.blood_group = ?';
      queryParams.push(bloodGroup);
    }

    if (city) {
      queryStr += ' AND LOWER(r.city) = LOWER(?)';
      queryParams.push(city.trim());
    }

    if (urgency) {
      queryStr += ' AND r.urgency = ?';
      queryParams.push(urgency);
    }

    if (userId) {
      queryStr += ' AND r.user_id = ?';
      queryParams.push(userId);
    }

    queryStr += ' ORDER BY r.created_at DESC';

    const requests = await db.query(queryStr, queryParams);
    res.json(requests);
  } catch (err) {
    console.error('Error fetching blood requests:', err);
    res.status(500).json({ message: 'Server error fetching requests', error: err.message });
  }
};

// @desc    Update request status (Fulfilled/Cancelled/Pending)
// @route   PUT /api/requests/:id/status
// @access  Private
const updateRequestStatus = async (req, res) => {
  const { status } = req.body;
  const requestId = req.params.id;

  if (!status) {
    return res.status(400).json({ message: 'Status is required' });
  }

  try {
    // Get the request to check ownership
    const requests = await db.query('SELECT * FROM BloodRequests WHERE id = ?', [requestId]);
    if (requests.length === 0) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    const request = requests[0];

    // Recipient owner or admin can update status
    if (request.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. You cannot modify this request.' });
    }

    // Update status
    await db.query('UPDATE BloodRequests SET status = ? WHERE id = ?', [status, requestId]);

    res.json({
      message: `Request status updated to ${status}`,
      requestId,
      status
    });
  } catch (err) {
    console.error('Error updating request status:', err);
    res.status(500).json({ message: 'Server error updating request status', error: err.message });
  }
};

// @desc    Get matching donors for a specific request ID
// @route   GET /api/requests/:id/matching
// @access  Public
const getMatchingDonors = async (req, res) => {
  const requestId = req.params.id;

  try {
    const requests = await db.query('SELECT * FROM BloodRequests WHERE id = ?', [requestId]);
    if (requests.length === 0) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    const request = requests[0];

    // Find all matching approved, available donors in the same city with the same blood group
    const matchingDonors = await db.query(
      `SELECT d.*, u.name, u.email 
       FROM Donors d
       INNER JOIN Users u ON d.user_id = u.id
       WHERE d.approved_status = 'Approved' 
         AND d.availability_status = 'Available'
         AND d.blood_group = ? 
         AND LOWER(d.city) = LOWER(?)`,
      [request.blood_group, request.city.trim()]
    );

    res.json(matchingDonors);
  } catch (err) {
    console.error('Error fetching matching donors:', err);
    res.status(500).json({ message: 'Server error fetching matching donors', error: err.message });
  }
};

// @desc    Manually notify a single donor about a request
// @route   POST /api/requests/:id/notify-donor/:donorId
// @access  Private
const notifySingleDonor = async (req, res) => {
  const { id: requestId, donorId } = req.params;

  try {
    const requests = await db.query('SELECT * FROM BloodRequests WHERE id = ?', [requestId]);
    if (requests.length === 0) {
      return res.status(404).json({ message: 'Blood request not found' });
    }
    const request = requests[0];

    const donors = await db.query(
      `SELECT d.*, u.name, u.email 
       FROM Donors d
       INNER JOIN Users u ON d.user_id = u.id
       WHERE d.id = ?`,
      [donorId]
    );

    if (donors.length === 0) {
      return res.status(404).json({ message: 'Donor not found' });
    }
    const donor = donors[0];

    // Send Simulated Email
    const subject = `🚨 CRITICAL URGENT ALERT: Blood Request for ${request.blood_group}`;
    const emailBody = `
      <h3>Emergency Direct Alert</h3>
      <p>Dear ${donor.name},</p>
      <p>A recipient has directly notified you regarding a critical emergency request for blood group <strong>${request.blood_group}</strong>.</p>
      <ul>
        <li><strong>Patient:</strong> ${request.patient_name}</li>
        <li><strong>Required at:</strong> ${request.hospital_name}, ${request.city}</li>
        <li><strong>Required By:</strong> ${request.required_date}</li>
        <li><strong>Contact Number:</strong> ${request.phone}</li>
      </ul>
      <p>Please respond if you are available. Your contribution can save a life.</p>
    `;

    const log = sendSimulatedEmail(donor.email, subject, emailBody);

    res.json({
      message: `Simulated direct notification sent to ${donor.name}!`,
      logId: log.id
    });
  } catch (err) {
    console.error('Error notifying donor:', err);
    res.status(500).json({ message: 'Server error notifying donor', error: err.message });
  }
};

module.exports = {
  createRequest,
  getRequests,
  updateRequestStatus,
  getMatchingDonors,
  notifySingleDonor
};
