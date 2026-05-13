const Event   = require('../models/Event');
const Booking = require('../models/Booking');

// ─── GET /api/events ──────────────────────────────────────────────────────────
// Supports ?category=...  ?date=YYYY-MM-DD  (combinable)
const getEvents = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.category) {
      filter.category = { $regex: req.query.category, $options: 'i' };
    }

    if (req.query.date) {
      const day   = new Date(req.query.date);
      const next  = new Date(day);
      next.setDate(next.getDate() + 1);
      filter.date = { $gte: day, $lt: next };
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.json({ count: events.length, events });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/events/:id ──────────────────────────────────────────────────────
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }
    res.json(event);
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/events  (admin only) ──────────────────────────────────────────
const createEvent = async (req, res, next) => {
  try {
    const { title, description, category, venue, date, time, seatCapacity, price } = req.body;

    if (!title || !date || !seatCapacity || price === undefined) {
      res.status(400);
      throw new Error('title, date, seatCapacity, and price are required');
    }

    const event = await Event.create({
      title, description, category, venue,
      date, time, seatCapacity, price,
      createdBy: req.user._id,
    });

    res.status(201).json({ message: 'Event created', event });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/events/:id  (admin only) ───────────────────────────────────────
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    // Prevent reducing capacity below already-booked seats
    if (
      req.body.seatCapacity !== undefined &&
      req.body.seatCapacity < event.bookedSeats
    ) {
      res.status(400);
      throw new Error(
        `Cannot reduce seat capacity below the number of already-booked seats (${event.bookedSeats})`
      );
    }

    // Prevent overwriting _id
    delete req.body._id;

    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({ message: 'Event updated', event: updated });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/events/:id  (admin only) ────────────────────────────────────
// Strategy: prevent deletion if bookings exist
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    const bookingCount = await Booking.countDocuments({ event: event._id });
    if (bookingCount > 0) {
      res.status(400);
      throw new Error(
        `Cannot delete — this event has ${bookingCount} existing booking(s). Cancel all bookings first.`
      );
    }

    await event.deleteOne();
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getEvents, getEventById, createEvent, updateEvent, deleteEvent };
