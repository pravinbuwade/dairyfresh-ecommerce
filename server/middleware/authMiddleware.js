const jwt = require('jsonwebtoken');
const User = require('../models/User');
const fallbackUsers = require('../data/fallbackUsers');

const protect = async (req, res, next) => {
  let token = req.cookies?.token;
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!process.env.MONGODB_URI) {
      req.user = fallbackUsers.findById(decoded.id);
      if (!req.user) return res.status(401).json({ message: 'User no longer exists' });
      return next();
    }
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User no longer exists' });
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};
module.exports = { protect };
