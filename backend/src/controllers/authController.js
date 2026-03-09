import { User } from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';
import { generateReferralCode } from '../utils/generateReferralCode.js';

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  contact: user.contact,
  role: user.role,
  referralCode: user.referralCode,
  joinedAt: user.createdAt
});

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, contact } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('name, email and password are required');
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    res.status(409);
    throw new Error('User already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    contact,
    role: 'AFFILIATE',
    referralCode: generateReferralCode(name)
  });

  res.status(201).json({
    token: generateToken(user._id.toString()),
    user: serializeUser(user)
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('email and password are required');
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({
    token: generateToken(user._id.toString()),
    user: serializeUser(user)
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
