if (!process.env.VERCEL) {
  require('dotenv').config({ path: __dirname + '/.env' });
}
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const path = require('path');
const connectDB = require('./config/database');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5500',
  credentials: true
}));
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(mongoSanitize());

let databasePromise;

const ensureDatabaseConnection = () => {
  if (!databasePromise) {
    databasePromise = connectDB().catch(error => {
      databasePromise = undefined;
      throw error;
    });
  }
  return databasePromise;
};

app.use('/api', async (req, res, next) => {
  if (!process.env.MONGODB_URI) return next();
  try {
    await ensureDatabaseConnection();
    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));

app.use(express.static(path.join(__dirname, '../client')));
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
if (require.main === module) {
  if (process.env.MONGODB_URI) {
    ensureDatabaseConnection().then(() => {
      app.listen(port, () => console.log(`DairyFresh API running on http://localhost:${port}`));
    }).catch(error => {
      console.error('Database connection failed:', error.message);
      process.exit(1);
    });
  } else {
    app.listen(port, () => console.log(`DairyFresh fallback server running on http://localhost:${port}`));
  }
}

module.exports = app;
