const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Room = require('../models/Room');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/timetable';

const seed = async () => {
  await mongoose.connect(MONGODB_URI);
  await User.deleteMany({});
  await Course.deleteMany({});
  await Faculty.deleteMany({});
  await Room.deleteMany({});

  // Seed users
  await User.create([
    { name: 'Admin', email: 'admin@example.com', passwordHash: '$2a$10$abcdefghijklmnopqrstuv', role: 'admin' },
    { name: 'Faculty One', email: 'faculty1@example.com', passwordHash: '$2a$10$abcdefghijklmnopqrstuv', role: 'faculty' },
    { name: 'Student One', email: 'student1@example.com', passwordHash: '$2a$10$abcdefghijklmnopqrstuv', role: 'student' }
  ]);

  // Seed courses
  await Course.create([
    { courseCode: 'CS101', title: 'Intro to CS', credits: 4, elective: false, mandatory: true },
    { courseCode: 'CS201', title: 'Algorithms', credits: 4, elective: false, mandatory: true },
    { courseCode: 'HUM101', title: 'Humanities Elective', credits: 2, elective: true, mandatory: false }
  ]);

  // Seed faculty
  await Faculty.create([
    { name: 'Faculty One', department: 'CS', availability: [{ day: 'Mon', timeSlots: ['09:00-10:00'] }] }
  ]);

  // Seed rooms
  await Room.create([
    { roomNumber: 'A101', capacity: 40, type: 'Lecture' },
    { roomNumber: 'B201', capacity: 30, type: 'Lab' }
  ]);

  console.log('Demo data seeded!');
  process.exit();
};

seed();
