const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { requireAdmin } = require('../middleware');

const router = express.Router();

router.get('/', requireAdmin, async (req, res, next) => {
  try {
    res.json(await Order.find().sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { customerName, phone, address, items } = req.body;
    if (!customerName?.trim() || !phone?.trim() || !address?.trim()) {
      return res.status(400).json({ message: 'Name, phone, and address are required.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Add at least one item to the order.' });
    }
    const quantities = new Map();
    for (const item of items) {
      if (!item || typeof item !== 'object') {
        return res.status(400).json({ message: 'Each item needs a valid product and quantity.' });
      }
      const quantity = Number(item.quantity);
      if (!mongoose.isValidObjectId(item.productId) || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: 'Each item needs a valid product and quantity.' });
      }
      quantities.set(item.productId, (quantities.get(item.productId) || 0) + quantity);
    }

    const products = await Product.find({ _id: { $in: [...quantities.keys()] } });
    if (products.length !== quantities.size) {
      return res.status(400).json({ message: 'One or more products are no longer available.' });
    }
    const orderItems = products.map(product => ({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: quantities.get(product.id)
    }));
    const totalPrice = orderItems.reduce((total, item) => total + item.price * item.quantity, 0);
    const order = await Order.create({ customerName, phone, address, items: orderItems, totalPrice });
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
