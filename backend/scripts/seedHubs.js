require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const SEED_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: true
  },
  {
    name: 'Vadodara Alkapuri Hub',
    city: 'Vadodara',
    pincode: '390007',
    isOperational: false
  }
];

const seedHubs = async () => {
  try {
    await connectDB();

    for (const hubData of SEED_HUBS) {
      await Hub.findOneAndUpdate(
        { pincode: hubData.pincode },
        { $setOnInsert: hubData },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const total = await Hub.countDocuments();
    console.log(`Seed complete. Total hubs in collection: ${total}`);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedHubs();
