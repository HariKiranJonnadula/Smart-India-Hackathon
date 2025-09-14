const express = require('express');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Room = require('../models/Room');
const auth = require('../middleware/auth');
const csv = require('csvtojson');
const multer = require('multer');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Bulk upload courses via CSV
router.post('/courses/bulk', auth('admin'), upload.single('file'), async (req, res, next) => {
  try {
    const jsonArray = await csv().fromString(req.file.buffer.toString());
    const courses = await Course.insertMany(jsonArray);
    res.json({ message: 'Courses uploaded', courses });
  } catch (err) {
    next(err);
  }
});

// Bulk upload faculty via CSV
router.post('/faculty/bulk', auth('admin'), upload.single('file'), async (req, res, next) => {
  try {
    const jsonArray = await csv().fromString(req.file.buffer.toString());
    const faculty = await Faculty.insertMany(jsonArray);
    res.json({ message: 'Faculty uploaded', faculty });
  } catch (err) {
    next(err);
  }
});

// Bulk upload rooms via CSV
router.post('/rooms/bulk', auth('admin'), upload.single('file'), async (req, res, next) => {
  try {
    const jsonArray = await csv().fromString(req.file.buffer.toString());
    const rooms = await Room.insertMany(jsonArray);
    res.json({ message: 'Rooms uploaded', rooms });
  } catch (err) {
    next(err);
  }
});

// Search/filter/paginate courses
router.get('/courses', auth('admin'), async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const query = search ? { title: { $regex: search, $options: 'i' } } : {};
    const total = await Course.countDocuments(query);
    const courses = await Course.find(query).skip((page - 1) * limit).limit(Number(limit));
    res.json({ total, courses });
  } catch (err) {
    next(err);
  }
});

// Search/filter/paginate faculty
router.get('/faculty', auth('admin'), async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const query = search ? { name: { $regex: search, $options: 'i' } } : {};
    const total = await Faculty.countDocuments(query);
    const faculty = await Faculty.find(query).skip((page - 1) * limit).limit(Number(limit));
    res.json({ total, faculty });
  } catch (err) {
    next(err);
  }
});

// Search/filter/paginate rooms
router.get('/rooms', auth('admin'), async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const query = search ? { roomNumber: { $regex: search, $options: 'i' } } : {};
    const total = await Room.countDocuments(query);
    const rooms = await Room.find(query).skip((page - 1) * limit).limit(Number(limit));
    res.json({ total, rooms });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
