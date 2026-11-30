require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  { name: 'Classic White Sneakers', price: 39.99, category: 'Lifestyle', sizes: ['38','39','40','41','42','43'], image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85', description: 'Clean everyday sneakers with a versatile look.' },
  { name: 'Air Runner Sport', price: 54.50, category: 'Running', sizes: ['39','40','41','42','43','44'], image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=85', description: 'Lightweight shoes for daily movement and training.' },
  { name: 'Street High Top', price: 47.00, category: 'Streetwear', sizes: ['38','39','40','41','42'], image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=85', description: 'A bold high-top style for casual outfits.' }
];

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'shoe_store' });
  const count = await Product.countDocuments();
  if (count === 0) await Product.insertMany(products);
  console.log(count === 0 ? 'Sample products added.' : 'Products already exist; seed skipped.');
  await mongoose.disconnect();
}
run().catch(error => { console.error(error); process.exit(1); });
