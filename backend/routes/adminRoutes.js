const express = require('express');
const router = express.Router();
const {
  getStats,
  getAllDonors,
  approveDonor,
  deleteDonor,
  getSearchHistory,
  getEmailLogs
} = require('../controllers/adminController');
const { adminProtect } = require('../middleware/authMiddleware');

router.get('/stats', adminProtect, getStats);
router.get('/donors', adminProtect, getAllDonors);
router.put('/donors/:id/approve', adminProtect, approveDonor);
router.delete('/donors/:id', adminProtect, deleteDonor);
router.get('/searches', adminProtect, getSearchHistory);
router.get('/emails', adminProtect, getEmailLogs);

module.exports = router;
