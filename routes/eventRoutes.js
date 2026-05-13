const express = require('express');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');

const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/',    getEvents);
router.get('/:id', getEventById);

// Admin only
router.post('/',    protect, adminOnly, createEvent);
router.put('/:id',  protect, adminOnly, updateEvent);
router.delete('/:id', protect, adminOnly, deleteEvent);

module.exports = router;
