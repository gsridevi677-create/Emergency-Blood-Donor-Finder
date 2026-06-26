const express = require('express');
const router = express.Router();
const {
  searchDonors,
  getDonorById,
  updateDonorStatus
} = require('../controllers/donorController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', searchDonors);
router.get('/:id', getDonorById);
router.put('/status', protect, updateDonorStatus);

module.exports = router;
