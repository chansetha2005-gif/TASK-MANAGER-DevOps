require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const { requireAdmin } = require('./middleware');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (req, res) => {
  res.json({ message: 'Setha Shoes API is running', database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected' });
});
app.get('/api/admin/check', requireAdmin, (req, res) => res.json({ ok: true }));
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: 'An unexpected server error occurred.' });
});

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI environment variable is required.');
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'shoe_store' });
  console.log('MongoDB connected successfully!');
  app.listen(port, '127.0.0.1', () => console.log(`Setha Shoes API listening on port ${port}`));
}

start().catch(error => {
  console.error('Unable to start API:', error);
  process.exit(1);
});
