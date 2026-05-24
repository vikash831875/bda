import dotenv from 'dotenv';
import connectDB from './config/db.js';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Lead from './models/Lead.js';
import Task from './models/Task.js';

dotenv.config();
const seedData = async () => {
  try {
    await connectDB();
    await User.deleteMany();
    await Lead.deleteMany();
    await Task.deleteMany();

    const password = await bcrypt.hash('Password123', 10);
    const admin = await User.create({ name: 'Admin User', email: 'admin@manufacturing.com', password, role: 'admin' });
    const manager = await User.create({ name: 'Sales Manager', email: 'manager@manufacturing.com', password, role: 'manager' });
    const employee = await User.create({ name: 'BDA Employee', email: 'employee@manufacturing.com', password, role: 'employee' });

    const leads = await Lead.create([
      {
        clientName: 'Acme Components',
        companyName: 'Acme Industries',
        email: 'contact@acme.com',
        phone: '555-0199',
        industry: 'Automotive',
        source: 'Referral',
        status: 'Negotiation',
        assignedTo: manager._id,
        dealValue: 14500,
        notes: 'Need updated quote after demo',
      },
      {
        clientName: 'Summit Fabricators',
        companyName: 'Summit Fabrication',
        email: 'info@summitfab.com',
        phone: '555-0182',
        industry: 'Manufacturing',
        source: 'Website',
        status: 'Interested',
        assignedTo: employee._id,
        dealValue: 8500,
        notes: 'Follow up after product brochure sent',
      },
      {
        clientName: 'River Mills',
        companyName: 'River Mills Co.',
        email: 'sales@rivermills.com',
        phone: '555-0149',
        industry: 'Textiles',
        source: 'Email',
        status: 'Converted',
        assignedTo: employee._id,
        dealValue: 21500,
        notes: 'Converted after pilot order',
      },
    ]);

    await Task.create([
      {
        title: 'Follow up with Summit Fabricators',
        description: 'Confirm project scope and send revised proposal',
        assignedTo: employee._id,
        priority: 'High',
        dueDate: new Date(new Date().setDate(new Date().getDate() + 5)),
        status: 'Pending',
      },
      {
        title: 'Prepare manager sales review',
        description: 'Compile lead performance charts and pipeline status',
        assignedTo: manager._id,
        priority: 'Medium',
        dueDate: new Date(new Date().setDate(new Date().getDate() + 3)),
        status: 'In Progress',
      },
    ]);

    console.log('Seed data created successfully');
    process.exit();
  } catch (error) {
    console.error('Seed error', error);
    process.exit(1);
  }
};

seedData();
