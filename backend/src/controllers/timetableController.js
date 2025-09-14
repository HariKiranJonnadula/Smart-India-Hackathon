const Timetable = require('../models/Timetable');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Room = require('../models/Room');
const User = require('../models/User');
const axios = require('axios');

// Get all timetables
exports.getAllTimetables = async (req, res, next) => {
  try {
    const { academicYear, semester } = req.query;
    
    const query = {};
    if (academicYear) query.academicYear = academicYear;
    if (semester) query.semester = parseInt(semester);
    
    const timetables = await Timetable.find(query)
      .populate('courseId facultyId roomId')
      .sort({ day: 1, startTime: 1 });
    
    res.json(timetables);
  } catch (err) {
    next(err);
  }
};

// Get timetable by ID
exports.getTimetableById = async (req, res, next) => {
  try {
    const timetable = await Timetable.findById(req.params.id)
      .populate('courseId facultyId roomId');
    
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }
    
    res.json(timetable);
  } catch (err) {
    next(err);
  }
};

// Get timetable for a specific owner (student or faculty)
exports.getTimetableByOwner = async (req, res, next) => {
  try {
    const { ownerId } = req.params;
    const { academicYear, semester } = req.query;
    
    const query = { ownerId };
    if (academicYear) query.academicYear = academicYear;
    if (semester) query.semester = parseInt(semester);
    
    const timetables = await Timetable.find(query)
      .populate('courseId facultyId roomId')
      .sort({ day: 1, startTime: 1 });
    
    res.json(timetables);
  } catch (err) {
    next(err);
  }
};

// Create timetable entry
exports.createTimetableEntry = async (req, res, next) => {
  try {
    const { ownerId, ownerModel, courseId, facultyId, roomId, day, timeSlot, startTime, endTime, academicYear, semester } = req.body;
    
    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(400).json({ message: 'Course not found' });
    }
    
    // Validate faculty exists
    const faculty = await Faculty.findById(facultyId);
    if (!faculty) {
      return res.status(400).json({ message: 'Faculty not found' });
    }
    
    // Validate room exists
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(400).json({ message: 'Room not found' });
    }
    
    // Check for conflicts
    const conflicts = await Timetable.find({
      $or: [
        // Same faculty, same day and time
        { facultyId, day, timeSlot },
        // Same room, same day and time
        { roomId, day, timeSlot },
        // Same owner, same day and time
        { ownerId, day, timeSlot }
      ]
    });
    
    if (conflicts.length > 0) {
      return res.status(400).json({
        message: 'Timetable conflict detected',
        conflicts
      });
    }
    
    // Create timetable entry
    const timetable = new Timetable({
      ownerId,
      ownerModel,
      courseId,
      facultyId,
      roomId,
      day,
      timeSlot,
      startTime,
      endTime,
      academicYear,
      semester,
      generatedBy: 'manual'
    });
    
    await timetable.save();
    
    res.status(201).json({
      message: 'Timetable entry created successfully',
      timetable
    });
  } catch (err) {
    next(err);
  }
};

// Update timetable entry
exports.updateTimetableEntry = async (req, res, next) => {
  try {
    const { courseId, facultyId, roomId, day, timeSlot, startTime, endTime, status, notes } = req.body;
    
    // Check for conflicts if changing time or location
    if (day || timeSlot || roomId || facultyId) {
      const timetable = await Timetable.findById(req.params.id);
      
      if (!timetable) {
        return res.status(404).json({ message: 'Timetable entry not found' });
      }
      
      const conflicts = await Timetable.find({
        _id: { $ne: req.params.id },
        $or: [
          // Same faculty, same day and time
          { facultyId: facultyId || timetable.facultyId, day: day || timetable.day, timeSlot: timeSlot || timetable.timeSlot },
          // Same room, same day and time
          { roomId: roomId || timetable.roomId, day: day || timetable.day, timeSlot: timeSlot || timetable.timeSlot },
          // Same owner, same day and time
          { ownerId: timetable.ownerId, day: day || timetable.day, timeSlot: timeSlot || timetable.timeSlot }
        ]
      });
      
      if (conflicts.length > 0) {
        return res.status(400).json({
          message: 'Timetable conflict detected',
          conflicts
        });
      }
    }
    
    const updatedTimetable = await Timetable.findByIdAndUpdate(
      req.params.id,
      { courseId, facultyId, roomId, day, timeSlot, startTime, endTime, status, notes },
      { new: true, runValidators: true }
    ).populate('courseId facultyId roomId');
    
    if (!updatedTimetable) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }
    
    res.json({
      message: 'Timetable entry updated successfully',
      timetable: updatedTimetable
    });
  } catch (err) {
    next(err);
  }
};

// Delete timetable entry
exports.deleteTimetableEntry = async (req, res, next) => {
  try {
    const timetable = await Timetable.findByIdAndDelete(req.params.id);
    
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }
    
    res.json({ message: 'Timetable entry deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// Generate timetable using AI service
exports.generateTimetable = async (req, res, next) => {
  try {
    const { algorithm = 'genetic', academicYear, semester } = req.body;
    
    // Fetch all data
    const students = await User.find({ role: 'student' }).populate('selectedCourses');
    const faculty = await Faculty.find();
    const courses = await Course.find();
    const rooms = await Room.find();

    if (students.length === 0 || faculty.length === 0 || courses.length === 0 || rooms.length === 0) {
      return res.status(400).json({ 
        message: 'Insufficient data for timetable generation',
        details: {
          students: students.length,
          faculty: faculty.length,
          courses: courses.length,
          rooms: rooms.length
        }
      });
    }

    // Prepare data for AI service
    const aiData = {
      algorithm,
      academicYear,
      semester,
      courses: courses.map(course => ({
        _id: course._id.toString(),
        courseCode: course.courseCode,
        title: course.title,
        credits: course.credits,
        department: course.department,
        roomType: course.roomType,
        duration: course.duration
      })),
      faculty: faculty.map(f => ({
        _id: f._id.toString(),
        name: f.name,
        department: f.department,
        subjects: f.subjects,
        availability: f.availability,
        maxHoursPerWeek: f.maxHoursPerWeek
      })),
      rooms: rooms.map(room => ({
        _id: room._id.toString(),
        roomNumber: room.roomNumber,
        capacity: room.capacity,
        type: room.type
      })),
      students: students.map(student => ({
        _id: student._id.toString(),
        name: student.name,
        department: student.department,
        selectedCourses: student.selectedCourses.map(c => c._id.toString())
      }))
    };

    // Call AI service
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:5001';
    const response = await axios.post(`${aiServiceUrl}/api/schedule/generate`, aiData);

    if (response.data.success) {
      // Save generated timetable
      const timetableEntries = response.data.timetable;
      const savedEntries = [];

      // Delete existing timetable for this semester and academic year
      await Timetable.deleteMany({ academicYear, semester });

      // Save new timetable entries
      for (const entry of timetableEntries) {
        const timetable = new Timetable({
          ...entry,
          generatedBy: `ai_${algorithm}`
        });
        await timetable.save();
        savedEntries.push(timetable);
      }

      res.json({
        message: 'Timetable generated successfully',
        entriesCount: savedEntries.length,
        timetable: savedEntries
      });
    } else {
      res.status(400).json({
        message: 'Failed to generate timetable',
        error: response.data.error
      });
    }
  } catch (err) {
    console.error('Timetable generation error:', err);
    next(err);
  }
};