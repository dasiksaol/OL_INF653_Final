require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');

const authRoutes    = require('./routes/authRoutes');
const eventRoutes   = require('./routes/eventRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const errorHandler  = require('./middleware/errorHandler');
const notFound      = require('./middleware/notFound');

const app = express();

// ─── Connect to MongoDB ───────────────────────────────────────────────────────
connectDB();

// ─── Global Middleware ────────────────────────────────────────────────────────
app.use(express.json());

// ─── Root welcome page ────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>Event Ticketing API</title>
      <style>
        body { font-family: sans-serif; max-width: 600px; margin: 80px auto; padding: 0 20px; color: #333; }
        h1   { color: #2c3e50; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 4px; }
        ul   { line-height: 2; }
      </style>
    </head>
    <body>
      <h1>🎟️ Event Ticketing API</h1>
      <p>The API is live. All routes are prefixed with <code>/api</code>.</p>
      <h2>Quick Reference</h2>
      <ul>
        <li><code>POST /api/auth/register</code> — Register</li>
        <li><code>POST /api/auth/login</code>    — Login</li>
        <li><code>GET  /api/events</code>         — Browse events</li>
        <li><code>POST /api/bookings</code>       — Book a ticket</li>
      </ul>
    </body>
    </html>
  `);
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/events',   eventRoutes);
app.use('/api/bookings', bookingRoutes);

// ─── 404 & Error Handling (must be last) ─────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
