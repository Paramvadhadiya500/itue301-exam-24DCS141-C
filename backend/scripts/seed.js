// Seeds hubs + a demo customer + a demo agent.  Run: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Hub.deleteMany({});
  const hubs = await Hub.insertMany([
    { name: 'Anand Central Hub', city: 'Anand', pincode: '388001', isOperational: true },
    { name: 'Ahmedabad West Hub', city: 'Ahmedabad', pincode: '380015', isOperational: true },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Surat Ring Road Hub', city: 'Surat', pincode: '395002', isOperational: false },
  ]);
  console.log(`Seeded ${hubs.length} hubs (1 non-operational)`);

  const hash = await bcrypt.hash('password123', 10);
  await Customer.deleteMany({ email: { $in: ['customer@swiftparcel.in', 'agent@swiftparcel.in'] } });
  await Customer.create([
    { name: 'Demo Customer', email: 'customer@swiftparcel.in', password: hash, phone: '9876543210', role: 'customer' },
    { name: 'Demo Agent', email: 'agent@swiftparcel.in', password: hash, phone: '9876500000', role: 'agent' },
  ]);
  console.log('Seeded customer@swiftparcel.in and agent@swiftparcel.in (password: password123)');

  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
