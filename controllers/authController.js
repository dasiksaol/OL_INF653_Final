const User          = require('../models/User');
const generateToken = require('../utils/generateToken');

// ─── POST /api/auth/register ──────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Basic presence validation
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    // Prevent self-promotion to admin through the public endpoint
    const safeRole = role === 'admin' ? 'user' : (role || 'user');

    const user = await User.create({ name, email, password, role: safeRole });

    res.status(201).json({
      message: 'Registration successful',
      user: {
        _id:   user._id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      },
      token: generateToken(user._id),
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Email and password are required');
    }

    // Explicitly select password (it is excluded by default via `select: false`)
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    res.json({
      message: 'Login successful',
      user: {
        _id:   user._id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      },
      token: generateToken(user._id),
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/auth/me (bonus convenience route) ───────────────────────────────
const getMe = async (req, res) => {
  const { _id, name, email, role } = req.user;
  res.json({ _id, name, email, role });
};

module.exports = { register, login, getMe };
