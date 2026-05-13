# 🎟️ Event Ticketing System REST API

A Node.js REST API for browsing events and booking tickets, with JWT-based authentication and role-based access control.

---

## Tech Stack

- **Node.js** + **Express**
- **MongoDB** + **Mongoose**
- **JWT** authentication
- **bcryptjs** for password hashing
- **qrcode** for QR generation (bonus)
- **nodemailer** for email confirmation (bonus)

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/event-ticketing-api.git
cd event-ticketing-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in:

| Variable         | Description                              |
|------------------|------------------------------------------|
| `MONGO_URI`      | MongoDB Atlas connection string          |
| `JWT_SECRET`     | Long random secret string                |
| `JWT_EXPIRES_IN` | Token lifetime e.g. `7d`                 |
| `PORT`           | Server port (default `5000`)             |
| `EMAIL_*`        | Optional — Gmail SMTP for confirmations  |

### 4. Run locally

```bash
# Development (auto-restarts with nodemon)
npm run dev

# Production
npm start
```

The server starts at `http://localhost:5000`

---

## Environment Variables

```
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development

# Optional email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=
```

---

## Deployed API

> https://your-project-name.onrender.com

---

## Endpoint List

### Auth
| Method | Endpoint               | Access | Description              |
|--------|------------------------|--------|--------------------------|
| POST   | /api/auth/register     | Public | Register a new user      |
| POST   | /api/auth/login        | Public | Login and receive JWT    |
| GET    | /api/auth/me           | User   | Get current user profile |

### Events
| Method | Endpoint               | Access | Description                        |
|--------|------------------------|--------|------------------------------------|
| GET    | /api/events            | Public | List all events (filterable)       |
| GET    | /api/events/:id        | Public | Get one event                      |
| POST   | /api/events            | Admin  | Create a new event                 |
| PUT    | /api/events/:id        | Admin  | Update an event                    |
| DELETE | /api/events/:id        | Admin  | Delete an event (no bookings only) |

Query params for GET /api/events:
- `?category=music`
- `?date=2025-12-01`
- Both combinable: `?category=music&date=2025-12-01`

### Bookings
| Method | Endpoint                       | Access | Description                     |
|--------|--------------------------------|--------|---------------------------------|
| GET    | /api/bookings                  | User   | Get my bookings                 |
| GET    | /api/bookings/:id              | User   | Get one booking (own only)      |
| POST   | /api/bookings                  | User   | Create a booking                |
| GET    | /api/bookings/validate/:qr     | User   | Validate a QR code (bonus)      |
| GET    | /api/bookings/admin/dashboard  | Admin  | Admin booking dashboard (bonus) |

---

## Request Examples

### Register
```json
POST /api/auth/register
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "secret123"
}
```

### Login
```json
POST /api/auth/login
{
  "email": "alice@example.com",
  "password": "secret123"
}
```
Returns a `token` — include it in subsequent requests:
```
Authorization: Bearer <token>
```

### Create Event (admin)
```json
POST /api/events
Authorization: Bearer <admin_token>
{
  "title": "Jazz Night",
  "category": "Music",
  "venue": "Blue Note Club",
  "date": "2025-12-15",
  "time": "8:00 PM",
  "seatCapacity": 100,
  "price": 25
}
```

### Book a Ticket
```json
POST /api/bookings
Authorization: Bearer <user_token>
{
  "eventId": "<event_id>",
  "quantity": 2
}
```

---

## Seeding an Admin User

MongoDB Atlas doesn't have a UI for setting roles — use this one-time script:

```bash
node -e "
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
mongoose.connect(process.env.MONGO_URI).then(async () => {
  await User.findOneAndUpdate(
    { email: 'admin@example.com' },
    { role: 'admin' }
  );
  console.log('Role updated');
  process.exit();
});
"
```

Or register normally then update the role in MongoDB Atlas under the users collection.

---

## Deployment (Render)

1. Push your code to GitHub (make sure `.env` is in `.gitignore`)
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add all environment variables from `.env` under **Environment**
6. Deploy — your URL will be `https://your-app-name.onrender.com`
