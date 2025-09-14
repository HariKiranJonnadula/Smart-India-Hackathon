const express = require('express');
const Faculty = require('../models/Faculty');
const Timetable = require('../models/Timetable');
const auth = require('../middleware/auth');

const router = express.Router();

// Update faculty availability
router.put('/availability', auth('faculty'), async (req, res, next) => {
  try {
    const { availability } = req.body;
    const faculty = await Faculty.findByIdAndUpdate(req.user.id, { availability }, { new: true });
    res.json({ message: 'Availability updated', faculty });
  } catch (err) {
    next(err);
  }
});

// View assigned courses (from timetable)
router.get('/courses', auth('faculty'), async (req, res, next) => {
  try {
    const timetables = await Timetable.find({ ownerId: req.user.id, ownerModel: 'Faculty' }).populate('courseId');
    const courses = timetables.map(t => t.courseId);
    res.json({ courses });
  } catch (err) {
    next(err);
  }
});

// View personal timetable
router.get('/timetable', auth('faculty'), async (req, res, next) => {
  try {
    const timetable = await Timetable.find({ ownerId: req.user.id, ownerModel: 'Faculty' }).populate('courseId roomId');
    res.json({ timetable });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
