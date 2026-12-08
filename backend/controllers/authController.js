const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 10;

function signToken(customer) {
  return jwt.sign({ id: customer._id.toString(), role: customer.role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
}

function publicCustomer(c) {
  return { id: c._id, name: c.name, email: c.email, phone: c.phone, role: c.role };
}

// POST /api/v1/auth/register  (role is ALWAYS customer; any client-sent role is ignored)
async function register(req, res) {
  const { name, email, password, phone } = req.body || {};
  if (!password || password.length < 6) throw new AppError('Password must be at least 6 characters', 400);

  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  const customer = await Customer.create({ name, email, password: hash, phone, role: 'customer' });

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { customer: publicCustomer(customer), token: signToken(customer) },
  });
}

// POST /api/v1/auth/login
async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) throw new AppError('Email and password are required', 400);

  const customer = await Customer.findOne({ email: String(email).toLowerCase() }).select('+password');
  const ok = customer && (await bcrypt.compare(password, customer.password));
  if (!ok) throw new AppError('Invalid email or password', 401);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { customer: publicCustomer(customer), token: signToken(customer) },
  });
}

// GET /api/v1/auth/me
async function me(req, res) {
  const customer = await Customer.findById(req.user.id);
  if (!customer) throw new AppError('Customer not found', 404);
  res.json({ success: true, data: publicCustomer(customer) });
}

module.exports = { register, login, me };
