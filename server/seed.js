// seed.js - Populates MongoDB with sample CVSU users, items, and claims for demo & testing
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

async function seedDatabase() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not defined in server/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  // Clear existing sample data so repeated runs stay clean and deterministic
  await Claim.deleteMany({});
  await Item.deleteMany({});
  await User.deleteMany({});

  const passwordHash = await bcrypt.hash('password123', 10);

  const [admin, juan, maria] = await User.create([
    {
      name: 'OSA Staff Admin',
      email: 'admin@cvsu.edu.ph',
      password: passwordHash,
      role: 'admin',
    },
    {
      name: 'Juan Dela Cruz',
      email: 'juan@cvsu.edu.ph',
      password: passwordHash,
      role: 'user',
    },
    {
      name: 'Maria Santos',
      email: 'maria@cvsu.edu.ph',
      password: passwordHash,
      role: 'user',
    },
  ]);

  const now = Date.now();
  const daysAgo = (days) => new Date(now - days * 24 * 60 * 60 * 1000);

  const items = await Item.create([
    {
      title: 'Black Casio Scientific Calculator (fx-991ES Plus)',
      description: 'Left on the wooden desk near the outlet after Math 101 class. Has a small blue sticker with initials "JDC" on the back cover.',
      category: 'Electronics',
      location: 'CEIT Building, Room 302',
      status: 'lost',
      dateReported: daysAgo(1),
      postedBy: juan._id,
    },
    {
      title: 'CvSU Student ID Lanyard & Card',
      description: 'Found near the main entrance turnstile. Green CvSU lanyard with a transparent card holder and student ID.',
      category: 'IDs & Cards',
      location: 'Main Library Entrance',
      status: 'found',
      dateReported: daysAgo(2),
      postedBy: maria._id,
    },
    {
      title: 'Aquaflask 32oz Stainless Tumbler (Mint Green)',
      description: 'Found beside the bleachers after PE class. Slightly dented at the bottom with a rubber boot.',
      category: 'Accessories',
      location: 'CvSU Gymnasium',
      status: 'found',
      dateReported: daysAgo(2),
      postedBy: juan._id,
    },
    {
      title: 'Green CvSU PE Uniform Jacket (Medium)',
      description: 'Misplaced my PE jacket on one of the benches during lunch break.',
      category: 'Clothing',
      location: 'Main Cafeteria',
      status: 'lost',
      dateReported: daysAgo(3),
      postedBy: maria._id,
    },
    {
      title: 'Data Structures & Algorithms Textbook',
      description: 'Spiral-bound copy with yellow highlighter notes on Chapter 4 (Trees & Graphs).',
      category: 'Books',
      location: 'DCS Study Area, Indang Campus',
      status: 'found',
      dateReported: daysAgo(4),
      postedBy: admin._id,
    },
    {
      title: 'Silver USB Flash Drive 64GB (SanDisk)',
      description: 'Found plugged into PC #14 in Computer Lab 2. Returned and verified via admin dashboard.',
      category: 'Electronics',
      location: 'CEIT Computer Lab 2',
      status: 'claimed',
      dateReported: daysAgo(6),
      postedBy: admin._id,
    },
  ]);

  // Seed sample claims (one pending for admin demo, one already approved)
  await Claim.create([
    {
      item: items[2]._id, // Aquaflask found by Juan
      claimedBy: maria._id,
      message: 'This is my mint green Aquaflask. It has a black silicone boot at the bottom and a small scratch near the cap.',
      status: 'pending',
    },
    {
      item: items[5]._id, // SanDisk USB
      claimedBy: juan._id,
      message: 'That is my 64GB SanDisk drive containing my DCIT 26 project files and lab exercises under folder JuanDC.',
      status: 'approved',
    },
  ]);

  console.log('Seed completed successfully!');
  console.log('Demo Accounts (password for all: password123):');
  console.log('  Admin   : admin@cvsu.edu.ph');
  console.log('  Student : juan@cvsu.edu.ph');
  console.log('  Student : maria@cvsu.edu.ph');

  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
