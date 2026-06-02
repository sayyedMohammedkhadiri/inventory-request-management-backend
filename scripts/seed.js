const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');
const Inventory = require('../models/Inventory');
const InventoryRequest = require('../models/InventoryRequest');

dotenv.config();

const sampleInventory = [
  ['A4 Paper Bundle', 'Stationery', 75, 100, 'bundles'],
  ['Blue Ball Pen', 'Stationery', 200, 250, 'pcs'],
  ['Black Marker', 'Stationery', 45, 80, 'pcs'],
  ['Stapler', 'Stationery', 30, 40, 'pcs'],
  ['Stapler Pins', 'Stationery', 120, 150, 'boxes'],
  ['File Folder', 'Stationery', 85, 100, 'pcs'],
  ['Printer Cartridge', 'Electronics', 12, 25, 'pcs'],
  ['Keyboard', 'Electronics', 18, 30, 'pcs'],
  ['Mouse', 'Electronics', 22, 35, 'pcs'],
  ['HDMI Cable', 'Electronics', 28, 50, 'pcs'],
  ['LAN Cable', 'Electronics', 40, 60, 'pcs'],
  ['Extension Board', 'Electronics', 15, 25, 'pcs'],
  ['Projector Remote', 'Electronics', 8, 15, 'pcs'],
  ['Whiteboard Duster', 'Classroom', 35, 50, 'pcs'],
  ['Whiteboard Marker Blue', 'Classroom', 60, 90, 'pcs'],
  ['Whiteboard Marker Black', 'Classroom', 58, 90, 'pcs'],
  ['Chalk Box', 'Classroom', 50, 80, 'boxes'],
  ['Attendance Register', 'Office', 18, 30, 'pcs'],
  ['Student Record Book', 'Office', 24, 40, 'pcs'],
  ['ID Card Holder', 'Office', 150, 200, 'pcs'],
  ['Notice Board Pins', 'Office', 90, 120, 'packs'],
  ['Glue Stick', 'Stationery', 42, 60, 'pcs'],
  ['Scissors', 'Stationery', 25, 40, 'pcs'],
  ['Transparent Tape', 'Stationery', 55, 80, 'rolls'],
  ['Brown Tape', 'Stationery', 36, 60, 'rolls'],
  ['Paper Clips', 'Stationery', 100, 150, 'boxes'],
  ['Binder Clips', 'Stationery', 70, 100, 'boxes'],
  ['Envelopes', 'Office', 180, 250, 'pcs'],
  ['Receipt Book', 'Office', 20, 35, 'pcs'],
  ['Calculator', 'Office', 10, 20, 'pcs'],
  ['USB Drive 32GB', 'Electronics', 16, 30, 'pcs'],
  ['USB Drive 64GB', 'Electronics', 12, 25, 'pcs'],
  ['Laptop Charger', 'Electronics', 9, 20, 'pcs'],
  ['Desktop Monitor', 'Electronics', 6, 12, 'pcs'],
  ['CPU Power Cable', 'Electronics', 30, 45, 'pcs'],
  ['Lab Coat', 'Lab', 25, 40, 'pcs'],
  ['Safety Gloves', 'Lab', 95, 120, 'pairs'],
  ['Safety Goggles', 'Lab', 28, 50, 'pcs'],
  ['Cleaning Cloth', 'Maintenance', 65, 100, 'pcs'],
  ['Hand Sanitizer', 'Maintenance', 38, 70, 'bottles'],
  ['Floor Cleaner', 'Maintenance', 20, 40, 'bottles'],
  ['Dustbin Bag', 'Maintenance', 110, 150, 'packs'],
  ['First Aid Kit', 'Safety', 5, 10, 'kits'],
  ['Fire Extinguisher Tag', 'Safety', 30, 50, 'pcs'],
  ['Visitor Pass', 'Office', 100, 150, 'pcs'],
  ['Library Card Sleeve', 'Library', 80, 120, 'pcs'],
  ['Book Label Sticker', 'Library', 200, 300, 'pcs'],
  ['Barcode Sticker Roll', 'Library', 18, 30, 'rolls'],
  ['Desk Name Plate', 'Office', 22, 35, 'pcs'],
  ['Printer Paper Tray', 'Electronics', 7, 12, 'pcs']
];

const seed = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      console.error('MONGODB_URI missing. Please create .env file first.');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding');

    await InventoryRequest.deleteMany();
    await Inventory.deleteMany();
    await User.deleteMany();

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin12345',
      role: 'admin'
    });

    await User.create({
      name: 'Staff User',
      email: 'staff@example.com',
      password: 'Staff12345',
      role: 'staff'
    });

    const inventoryDocs = sampleInventory.map(([itemName, category, availableQuantity, maxQuantity, unit]) => ({
      itemName,
      category,
      description: `${itemName} used for institutional inventory operations`,
      availableQuantity,
      maxQuantity,
      unit,
      createdBy: admin._id
    }));

    await Inventory.insertMany(inventoryDocs);

    console.log('Seed completed successfully');
    console.log('Admin login: admin@example.com / Admin12345');
    console.log('Staff login: staff@example.com / Staff12345');
    console.log('50 inventory items inserted');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
