require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');

const hubs = [
  { name: 'Mumbai Central Hub', city: 'Mumbai', pincode: '400001', isOperational: true },
  { name: 'Delhi North Hub', city: 'Delhi', pincode: '110001', isOperational: true },
  { name: 'Bengaluru East Hub', city: 'Bengaluru', pincode: '560001', isOperational: false },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Hub.deleteMany({});
    const inserted = await Hub.insertMany(hubs);
    console.log(`Seeded ${inserted.length} hubs`);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
