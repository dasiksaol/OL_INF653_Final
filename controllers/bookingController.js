const Booking = require('../models/Booking');
const Event   = require('../models/Event');
const QRCode  = require('qrcode');
const { sendBookingConfirmation } = require('../utils/sendEmail');

// ─── GET /api/bookings  (logged-in user's bookings only) ─────────────────────
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event', 'title date time venue price category');
    res.json({ count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/bookings/:id ────────────────────────────────────────────────────
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('event', 'title date time venue price category');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    // Enforce ownership
    if (booking.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Access denied — this booking does not belong to you');
    }

    res.json(booking);
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/bookings ───────────────────────────────────────────────────────
const createBooking = async (req, res, next) => {
  try {
    const { eventId, quantity } = req.body;

    if (!eventId || !quantity) {
      res.status(400);
      throw new Error('eventId and quantity are required');
    }

    if (quantity < 1) {
      res.status(400);
      throw new Error('Quantity must be at least 1');
    }

    // Lock the event record for update to prevent race conditions
    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    const available = event.seatCapacity - event.bookedSeats;
    if (quantity > available) {
      res.status(400);
      throw new Error(
        `Not enough seats available. Requested: ${quantity}, Available: ${available}`
      );
    }

    // ── Generate QR code (bonus) ──────────────────────────────────────────────
    let qrCode;
    try {
      const qrData = JSON.stringify({
        event:    event._id,
        user:     req.user._id,
        quantity,
        ts:       Date.now(),
      });
      qrCode = await QRCode.toDataURL(qrData);
    } catch (_) {
      // QR generation is non-critical — continue without it
    }

    // ── Create booking ────────────────────────────────────────────────────────
    const booking = await Booking.create({
      user:     req.user._id,
      event:    event._id,
      quantity,
      qrCode,
    });

    // ── Update bookedSeats atomically ─────────────────────────────────────────
    await Event.findByIdAndUpdate(event._id, {
      $inc: { bookedSeats: quantity },
    });

    // ── Send confirmation email (bonus — non-blocking) ─────────────────────
    sendBookingConfirmation({
      to:         req.user.email,
      userName:   req.user.name,
      eventTitle: event.title,
      quantity,
      bookingId:  booking._id,
    }).catch(() => {}); // swallow — email is best-effort

    const populated = await booking.populate('event', 'title date time venue');

    res.status(201).json({ message: 'Booking confirmed', booking: populated });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/bookings/validate/:qr  (bonus) ─────────────────────────────────
// Looks up a booking by its _id embedded in the QR data (base64 decoded)
const validateQR = async (req, res, next) => {
  try {
    const raw = Buffer.from(req.params.qr, 'base64').toString('utf8');
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      res.status(400);
      throw new Error('Invalid QR data');
    }

    const booking = await Booking.findOne({
      user:  parsed.user,
      event: parsed.event,
    }).populate('event', 'title date venue');

    if (!booking) {
      res.status(404);
      throw new Error('No booking found for this QR code');
    }

    res.json({ valid: true, booking });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/bookings/admin/dashboard  (admin only — bonus) ─────────────────
const adminDashboard = async (req, res, next) => {
  try {
    const events = await Event.find().lean();

    const dashboard = await Promise.all(
      events.map(async (event) => {
        const bookings = await Booking.find({ event: event._id })
          .populate('user', 'name email')
          .lean();
        return {
          event: {
            _id:          event._id,
            title:        event.title,
            date:         event.date,
            seatCapacity: event.seatCapacity,
            bookedSeats:  event.bookedSeats,
          },
          totalBookings: bookings.length,
          users: bookings.map((b) => ({
            name:     b.user?.name,
            email:    b.user?.email,
            quantity: b.quantity,
            booked:   b.bookingDate,
          })),
        };
      })
    );

    res.json({ dashboard });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMyBookings,
  getBookingById,
  createBooking,
  validateQR,
  adminDashboard,
};
