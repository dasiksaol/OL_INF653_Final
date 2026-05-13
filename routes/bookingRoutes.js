const express = require('express');
const {
  getMyBookings,
  getBookingById,
  createBooking,
  validateQR,
  adminDashboard,
} = require('../controllers/bookingController');

const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// NOTE: specific routes must be declared before /:id to avoid conflicts
router.get('/validate/:qr',      protect, validateQR);         // bonus
router.get('/admin/dashboard',   protect, adminOnly, adminDashboard); // bonus

router.get('/',    protect, getMyBookings);
router.get('/:id', protect, getBookingById);
router.post('/',   protect, createBooking);

module.exports = router;
