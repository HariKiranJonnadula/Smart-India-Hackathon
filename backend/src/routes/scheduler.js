const express = require('express');
const axios = require('axios');
const Timetable = require('../models/Timetable');
const Room = require('../models/Room');
const Faculty = require('../models/Faculty');
const User = require('../models/User');
const Course = require('../models/Course');
const auth = require('../middleware/auth');

const router = express.Router();

// AI-powered timetable generation
router.post('/generate', auth('admin'), async (req, res, next) => {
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
      courses: courses.map(course => ({
        _id: course._id.toString(),
        courseCode: course.courseCode,
        title: course.title,
        credits: course.credits,
        elective: course.elective,
        mandatory: course.mandatory,
        department: course.department,
        prerequisites: course.prerequisites.map(p => p.toString()),
        maxStudents: course.maxStudents,
        minStudents: course.minStudents,
        duration: course.duration,
        labRequired: course.labRequired,
        roomType: course.roomType,
        skillBased: course.skillBased,
        multidisciplinary: course.multidisciplinary
      })),
      faculty: faculty.map(fac => ({
        _id: fac._id.toString(),
        name: fac.name,
        department: fac.department,
        subjects: fac.subjects,
        availability: fac.availability,
        maxHoursPerWeek: fac.maxHoursPerWeek,
        preferredTimeSlots: fac.preferredTimeSlots
      })),
      rooms: rooms.map(room => ({
        _id: room._id.toString(),
        roomNumber: room.roomNumber,
        capacity: room.capacity,
        type: room.type,
        equipment: room.equipment,
        department: room.department
      })),
      students: students.map(student => ({
        _id: student._id.toString(),
        name: student.name,
        department: student.department,
        selectedCourses: student.selectedCourses.map(c => c._id.toString()),
        creditLimit: student.creditLimit,
        multidisciplinary: student.multidisciplinary,
        electiveCreditsRequired: student.electiveCreditsRequired
      })),
      algorithm
    };

    // Call AI service
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:5001';
    
    try {
      const response = await axios.post(`${aiServiceUrl}/api/schedule/generate`, aiData, {
        timeout: 300000 // 5 minutes timeout
      });

      if (!response.data.success) {
        throw new Error(response.data.message || 'AI service failed');
      }

      const aiResult = response.data.data;
      
      // Clear existing timetables for this academic year/semester
      const deleteFilter = {};
      if (academicYear) deleteFilter.academicYear = academicYear;
      if (semester) deleteFilter.semester = semester;
      
      await Timetable.deleteMany(deleteFilter);

      // Convert AI result to timetable entries
      const timetableEntries = [];
      
      for (const entry of aiResult.timetable) {
        // Find students enrolled in this course
        const enrolledStudents = students.filter(student => 
          student.selectedCourses.some(course => course._id.toString() === entry.course.id)
        );

        // Create timetable entry for each enrolled student
        for (const student of enrolledStudents) {
          timetableEntries.push({
            ownerId: student._id,
            ownerModel: 'User',
            courseId: entry.course.id,
            facultyId: entry.faculty.id,
            roomId: entry.room.id,
            day: entry.schedule.day,
            timeSlot: entry.schedule.time_slot,
            startTime: entry.schedule.time_slot.split('-')[0],
            endTime: entry.schedule.time_slot.split('-')[1],
            academicYear: academicYear || new Date().getFullYear().toString(),
            semester: semester || 1,
            status: 'scheduled',
            generatedBy: `ai_${algorithm}`,
            constraints: {
              noConflicts: true,
              roomCapacity: true,
              facultyAvailability: true,
              studentAvailability: true
            }
          });
        }

        // Create timetable entry for faculty
        timetableEntries.push({
          ownerId: entry.faculty.id,
          ownerModel: 'Faculty',
          courseId: entry.course.id,
          facultyId: entry.faculty.id,
          roomId: entry.room.id,
          day: entry.schedule.day,
          timeSlot: entry.schedule.time_slot,
          startTime: entry.schedule.time_slot.split('-')[0],
          endTime: entry.schedule.time_slot.split('-')[1],
          academicYear: academicYear || new Date().getFullYear().toString(),
          semester: semester || 1,
          status: 'scheduled',
          generatedBy: `ai_${algorithm}`,
          constraints: {
            noConflicts: true,
            roomCapacity: true,
            facultyAvailability: true,
            studentAvailability: true
          }
        });
      }

      // Insert new timetable entries
      await Timetable.insertMany(timetableEntries);

      res.json({
        message: 'AI-powered timetable generated successfully',
        algorithm,
        statistics: {
          totalEntries: timetableEntries.length,
          studentEntries: timetableEntries.filter(t => t.ownerModel === 'User').length,
          facultyEntries: timetableEntries.filter(t => t.ownerModel === 'Faculty').length,
          coursesScheduled: aiResult.timetable.length,
          aiStatistics: aiResult.statistics
        },
        timetable: aiResult.timetable
      });

    } catch (aiError) {
      console.error('AI Service Error:', aiError.message);
      
      // Fallback to simple rule-based generation
      console.log('Falling back to rule-based generation...');
      
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
      const timeSlots = ['08:00-09:00', '09:00-10:00', '10:00-11:00', '11:00-12:00', '13:00-14:00', '14:00-15:00'];
      let timetableEntries = [];
      let slotIndex = 0;
      let roomIndex = 0;
      let facultyIndex = 0;

      for (const student of students) {
        for (const course of student.selectedCourses) {
          const day = days[slotIndex % days.length];
          const timeSlot = timeSlots[slotIndex % timeSlots.length];
          const room = rooms[roomIndex % rooms.length];
          const fac = faculty[facultyIndex % faculty.length];

          timetableEntries.push({
            ownerId: student._id,
            ownerModel: 'User',
            courseId: course._id,
            facultyId: fac._id,
            roomId: room._id,
            day,
            timeSlot,
            startTime: timeSlot.split('-')[0],
            endTime: timeSlot.split('-')[1],
            academicYear: academicYear || new Date().getFullYear().toString(),
            semester: semester || 1,
            status: 'scheduled',
            generatedBy: 'manual_fallback',
            constraints: {
              noConflicts: false,
              roomCapacity: room.capacity >= course.maxStudents,
              facultyAvailability: true,
              studentAvailability: true
            }
          });

          timetableEntries.push({
            ownerId: fac._id,
            ownerModel: 'Faculty',
            courseId: course._id,
            facultyId: fac._id,
            roomId: room._id,
            day,
            timeSlot,
            startTime: timeSlot.split('-')[0],
            endTime: timeSlot.split('-')[1],
            academicYear: academicYear || new Date().getFullYear().toString(),
            semester: semester || 1,
            status: 'scheduled',
            generatedBy: 'manual_fallback',
            constraints: {
              noConflicts: false,
              roomCapacity: room.capacity >= course.maxStudents,
              facultyAvailability: true,
              studentAvailability: true
            }
          });

          slotIndex++;
          roomIndex++;
          facultyIndex++;
        }
      }

      await Timetable.insertMany(timetableEntries);

      res.json({
        message: 'Fallback timetable generated (AI service unavailable)',
        algorithm: 'manual_fallback',
        statistics: {
          totalEntries: timetableEntries.length,
          studentEntries: timetableEntries.filter(t => t.ownerModel === 'User').length,
          facultyEntries: timetableEntries.filter(t => t.ownerModel === 'Faculty').length,
          coursesScheduled: courses.length
        },
        warning: 'AI service unavailable, used simple rule-based generation'
      });
    }

  } catch (err) {
    next(err);
  }
});

// Get timetable generation status
router.get('/status', auth(['admin', 'faculty']), async (req, res, next) => {
  try {
    const { academicYear, semester } = req.query;
    
    const filter = {};
    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = parseInt(semester);
    
    const totalEntries = await Timetable.countDocuments(filter);
    const byGeneration = await Timetable.aggregate([
      { $match: filter },
      { $group: { _id: '$generatedBy', count: { $sum: 1 } } }
    ]);
    
    const byStatus = await Timetable.aggregate([
      { $match: filter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    res.json({
      totalEntries,
      byGeneration,
      byStatus,
      lastGenerated: await Timetable.findOne(filter).sort({ createdAt: -1 }).select('createdAt')
    });
  } catch (err) {
    next(err);
  }
});

// Get timetable statistics
router.get('/statistics', auth(['admin', 'faculty']), async (req, res, next) => {
  try {
    const { academicYear, semester } = req.query;
    
    const filter = {};
    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = parseInt(semester);
    
    const stats = await Timetable.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalClasses: { $sum: 1 },
          uniqueCourses: { $addToSet: '$courseId' },
          uniqueFaculty: { $addToSet: '$facultyId' },
          uniqueRooms: { $addToSet: '$roomId' },
          byDay: {
            $push: {
              day: '$day',
              timeSlot: '$timeSlot'
            }
          }
        }
      },
      {
        $project: {
          totalClasses: 1,
          uniqueCourseCount: { $size: '$uniqueCourses' },
          uniqueFacultyCount: { $size: '$uniqueFaculty' },
          uniqueRoomCount: { $size: '$uniqueRooms' },
          byDay: 1
        }
      }
    ]);
    
    res.json(stats[0] || {
      totalClasses: 0,
      uniqueCourseCount: 0,
      uniqueFacultyCount: 0,
      uniqueRoomCount: 0,
      byDay: []
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
