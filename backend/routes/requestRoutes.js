const express = require('express');
const router = express.Router();
const {
  createRequest,
  getRequests,
  updateRequestStatus,
  getMatchingDonors,
  notifySingleDonor
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createRequest);
router.get('/', getRequests);
router.put('/:id/status', protect, updateRequestStatus);
router.get('/:id/matching', getMatchingDonors);
router.post('/:id/notify-donor/:donorId', protect, notifySingleDonor);

module.exports = router;
