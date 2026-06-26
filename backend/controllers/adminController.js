const db = require('../config/db');
const { getSimulatedEmails } = require('../utils/emailSimulator');

// @desc    Get dashboard statistics for Admin
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getStats = async (req, res) => {
  try {
    // 1. Total users count
    const totalUsersRes = await db.query('SELECT COUNT(*) as count FROM Users');
    const totalUsers = totalUsersRes[0].count;

    // 2. Donors count (approved and pending)
    const donorsCountRes = await db.query(
      `SELECT 
         COUNT(*) as total,
         SUM(CASE WHEN approved_status = 'Approved' THEN 1 ELSE 0 END) as approved,
         SUM(CASE WHEN approved_status = 'Pending' THEN 1 ELSE 0 END) as pending
       FROM Donors`
    );
    const totalDonors = donorsCountRes[0].total || 0;
    const approvedDonors = donorsCountRes[0].approved || 0;
    const pendingDonors = donorsCountRes[0].pending || 0;

    // 3. Blood Requests count
    const requestsCountRes = await db.query(
      `SELECT 
         COUNT(*) as total,
         SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
         SUM(CASE WHEN status = 'Fulfilled' THEN 1 ELSE 0 END) as fulfilled
       FROM BloodRequests`
    );
    const totalRequests = requestsCountRes[0].total || 0;
    const pendingRequests = requestsCountRes[0].pending || 0;
    const fulfilledRequests = requestsCountRes[0].fulfilled || 0;

    // 4. Donors by Blood Group count
    const donorsByBloodGroup = await db.query(
      `SELECT blood_group, COUNT(*) as count 
       FROM Donors 
       WHERE approved_status = 'Approved' 
       GROUP BY blood_group`
    );

    // 5. Recent blood requests
    const recentRequests = await db.query(
      `SELECT r.*, u.name as requester_name 
       FROM BloodRequests r
       INNER JOIN Users u ON r.user_id = u.id
       ORDER BY r.created_at DESC 
       LIMIT 5`
    );

    res.json({
      totalUsers,
      totalDonors,
      approvedDonors,
      pendingDonors,
      totalRequests,
      pendingRequests,
      fulfilledRequests,
      donorsByBloodGroup,
      recentRequests
    });
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    res.status(500).json({ message: 'Server error fetching statistics', error: err.message });
  }
};

// @desc    Get all donors (including pending/rejected)
// @route   GET /api/admin/donors
// @access  Private (Admin only)
const getAllDonors = async (req, res) => {
  try {
    const donors = await db.query(
      `SELECT d.*, u.name, u.email 
       FROM Donors d
       INNER JOIN Users u ON d.user_id = u.id
       ORDER BY d.approved_status DESC, d.created_at DESC`
    );

    // Parse floats
    const processedDonors = donors.map((d) => {
      d.latitude = parseFloat(d.latitude);
      d.longitude = parseFloat(d.longitude);
      return d;
    });

    res.json(processedDonors);
  } catch (err) {
    console.error('Error fetching all donors:', err);
    res.status(500).json({ message: 'Server error fetching donors', error: err.message });
  }
};

// @desc    Approve or reject a donor profile
// @route   PUT /api/admin/donors/:id/approve
// @access  Private (Admin only)
const approveDonor = async (req, res) => {
  const donorId = req.params.id;
  const { status } = req.body; // 'Approved' or 'Rejected'

  if (!status || !['Approved', 'Rejected', 'Pending'].includes(status)) {
    return res.status(400).json({ message: 'Invalid approved status' });
  }

  try {
    const donors = await db.query('SELECT user_id FROM Donors WHERE id = ?', [donorId]);
    if (donors.length === 0) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    await db.query(
      'UPDATE Donors SET approved_status = ? WHERE id = ?',
      [status, donorId]
    );

    res.json({
      message: `Donor status updated to ${status}`,
      donorId,
      approvedStatus: status
    });
  } catch (err) {
    console.error('Error approving donor:', err);
    res.status(500).json({ message: 'Server error updating donor approval', error: err.message });
  }
};

// @desc    Delete a donor profile (and their User account)
// @route   DELETE /api/admin/donors/:id
// @access  Private (Admin only)
const deleteDonor = async (req, res) => {
  const donorId = req.params.id;

  try {
    const donors = await db.query('SELECT user_id FROM Donors WHERE id = ?', [donorId]);
    if (donors.length === 0) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    const userId = donors[0].user_id;

    // Deleting the User will delete the linked Donor cascade-wise
    await db.query('DELETE FROM Users WHERE id = ?', [userId]);

    res.json({
      message: 'Donor profile and associated user account deleted successfully',
      donorId
    });
  } catch (err) {
    console.error('Error deleting donor:', err);
    res.status(500).json({ message: 'Server error deleting donor', error: err.message });
  }
};

// @desc    Get user search history
// @route   GET /api/admin/searches
// @access  Private (Admin only)
const getSearchHistory = async (req, res) => {
  try {
    const searches = await db.query(
      `SELECT s.*, COALESCE(u.name, 'Guest') as username 
       FROM SearchHistory s
       LEFT JOIN Users u ON s.user_id = u.id
       ORDER BY s.searched_at DESC
       LIMIT 50`
    );
    res.json(searches);
  } catch (err) {
    console.error('Error fetching search history:', err);
    res.status(500).json({ message: 'Server error fetching search history', error: err.message });
  }
};

// @desc    Get email simulator logs
// @route   GET /api/admin/emails
// @access  Private (Admin only)
const getEmailLogs = (req, res) => {
  try {
    const logs = getSimulatedEmails();
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving email logs', error: err.message });
  }
};

module.exports = {
  getStats,
  getAllDonors,
  approveDonor,
  deleteDonor,
  getSearchHistory,
  getEmailLogs
};
