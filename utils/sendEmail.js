const nodemailer = require('nodemailer');

/**
 * Send a booking confirmation email.
 * Only runs when EMAIL_USER is configured; silently skips otherwise.
 */
const sendBookingConfirmation = async ({ to, userName, eventTitle, quantity, bookingId }) => {
  if (!process.env.EMAIL_USER) return; // email not configured — skip silently

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Event Ticketing" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
    to,
    subject: `Booking Confirmed — ${eventTitle}`,
    html: `
      <h2>Hi ${userName},</h2>
      <p>Your booking is confirmed! 🎉</p>
      <ul>
        <li><strong>Event:</strong> ${eventTitle}</li>
        <li><strong>Tickets:</strong> ${quantity}</li>
        <li><strong>Booking ID:</strong> ${bookingId}</li>
      </ul>
      <p>Enjoy the event!</p>
    `,
  });
};

module.exports = { sendBookingConfirmation };
