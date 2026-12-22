const bcrypt = require('bcryptjs');

const users = new Map();
let seeded = false;

const seedUsers = () => {
  if (seeded) return;
  seeded = true;
  users.set('admin@dairyfresh.com', {
    _id: '64b000000000000000000001',
    name: 'DairyFresh Admin',
    email: 'admin@dairyfresh.com',
    phone: '9999999999',
    passwordHash: bcrypt.hashSync('Admin@123', 12),
    role: 'admin',
    addresses: [],
    wishlist: []
  });
  users.set('demo@dairyfresh.com', {
    _id: '64b000000000000000000002',
    name: 'DairyFresh Demo',
    email: 'demo@dairyfresh.com',
    phone: '9876543210',
    passwordHash: bcrypt.hashSync('Demo@123', 12),
    role: 'customer',
    addresses: [],
    wishlist: []
  });
};

const normalizeEmail = email => String(email || '').toLowerCase().trim();

const findByEmail = email => {
  seedUsers();
  return users.get(normalizeEmail(email));
};

const findById = id => {
  seedUsers();
  return Array.from(users.values()).find(user => user._id === id);
};

const createUser = async ({ name, email, phone, password }) => {
  seedUsers();
  const normalizedEmail = normalizeEmail(email);
  if (users.has(normalizedEmail)) return null;
  const user = {
    _id: `64b${String(Date.now()).padStart(21, '0')}`,
    name: String(name).trim(),
    email: normalizedEmail,
    phone: String(phone).trim(),
    passwordHash: await bcrypt.hash(password, 12),
    role: 'customer',
    addresses: [],
    wishlist: []
  };
  users.set(normalizedEmail, user);
  return user;
};

const comparePassword = (user, password) => bcrypt.compare(password, user.passwordHash);

module.exports = { findByEmail, findById, createUser, comparePassword };
