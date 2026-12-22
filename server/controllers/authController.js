const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const fallbackUsers = require('../data/fallbackUsers');

const setAuthCookie = (res, token) => res.cookie('token', token, {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === 'true',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000
});
const publicUser = (user) => ({
  _id: user._id, name: user.name, email: user.email, phone: user.phone,
  role: user.role, addresses: user.addresses, wishlist: user.wishlist
});

exports.register = async (req, res) => {
  const { name, email, phone, password, confirmPassword } = req.body;
  if (!name || !email || !phone || !password) return res.status(400).json({ message: 'All fields are required' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  if (password !== confirmPassword) return res.status(400).json({ message: 'Passwords do not match' });
  if (!process.env.MONGODB_URI) {
    const normalizedEmail = email.toLowerCase().trim();
    if (fallbackUsers.findByEmail(normalizedEmail)) {
      return res.status(409).json({ message: 'An account already exists with this email' });
    }
    const user = await fallbackUsers.createUser({ name, email: normalizedEmail, phone, password });
    if (!user) return res.status(409).json({ message: 'An account already exists with this email' });
    const token = generateToken(user._id);
    setAuthCookie(res, token);
    return res.status(201).json({ token, user: publicUser(user) });
  }
  if (await User.findOne({ email: email.toLowerCase().trim() })) {
    return res.status(409).json({ message: 'An account already exists with this email' });
  }
  const user = await User.create({ name, email, phone, password });
  const token = generateToken(user._id);
  setAuthCookie(res, token);
  res.status(201).json({ token, user: publicUser(user) });
};
exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  if (!process.env.MONGODB_URI) {
    const user = fallbackUsers.findByEmail(email);
    if (!user || !(await fallbackUsers.comparePassword(user, password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = generateToken(user._id);
    setAuthCookie(res, token);
    return res.json({ token, user: publicUser(user) });
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  const token = generateToken(user._id);
  setAuthCookie(res, token);
  res.json({ token, user: publicUser(user) });
};
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
};
exports.me = async (req, res) => res.json({ user: publicUser(req.user) });
exports.updateProfile = async (req, res) => {
  const { name, phone, addresses } = req.body;
  if (name) req.user.name = name;
  if (phone) req.user.phone = phone;
  if (Array.isArray(addresses)) req.user.addresses = addresses;
  if (process.env.MONGODB_URI) await req.user.save();
  res.json({ user: publicUser(req.user) });
};
exports.changePassword = async (req, res) => {
  if (!process.env.MONGODB_URI) {
    const { currentPassword, password } = req.body;
    if (!currentPassword || !(await fallbackUsers.comparePassword(req.user, currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    if (!password || password.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' });
    req.user.passwordHash = await require('bcryptjs').hash(password, 12);
    return res.json({ message: 'Password changed successfully' });
  }
  const { currentPassword, password } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!currentPassword || !(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  if (!password || password.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' });
  user.password = password;
  await user.save();
  res.json({ message: 'Password changed successfully' });
};
exports.forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase().trim() });
  if (!user) return res.status(404).json({ message: 'No account found with this email' });
  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });
  res.json({
    message: 'Password reset token generated',
    resetToken: process.env.NODE_ENV === 'development' ? rawToken : undefined
  });
};
exports.resetPassword = async (req, res) => {
  const tokenHash = crypto.createHash('sha256').update(String(req.params.token)).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: tokenHash,
    resetPasswordExpires: { $gt: new Date() }
  }).select('+password +resetPasswordToken +resetPasswordExpires');
  if (!user) return res.status(400).json({ message: 'Reset token is invalid or expired' });
  if (!req.body.password || req.body.password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  res.json({ message: 'Password reset successfully' });
};
