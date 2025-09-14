const Course = require('../models/Course');
const { validationResult } = require('express-validator');

// Get all courses with filtering and pagination
exports.getCourses = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      department, 
      semester, 
      academicYear, 
      elective, 
      skillBased,
      search 
    } = req.query;

    const filter = {};
    if (department) filter.department = department;
    if (semester) filter.semester = parseInt(semester);
    if (academicYear) filter.academicYear = academicYear;
    if (elective !== undefined) filter.elective = elective === 'true';
    if (skillBased !== undefined) filter.skillBased = skillBased === 'true';
    if (search) {
      filter.$or = [
        { courseCode: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const courses = await Course.find(filter)
      .populate('prerequisites', 'courseCode title')
      .sort({ courseCode: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Course.countDocuments(filter);

    res.json({
      courses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (err) {
    next(err);
  }
};

// Get course by ID
exports.getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('prerequisites', 'courseCode title credits');
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json(course);
  } catch (err) {
    next(err);
  }
};

// Create new course
exports.createCourse = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const course = new Course(req.body);
    await course.save();
    
    res.status(201).json({
      message: 'Course created successfully',
      course
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: 'Course code already exists',
        field: 'courseCode'
      });
    }
    next(err);
  }
};

// Update course
exports.updateCourse = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const course = await Course.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    ).populate('prerequisites', 'courseCode title');
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json({
      message: 'Course updated successfully',
      course
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: 'Course code already exists',
        field: 'courseCode'
      });
    }
    next(err);
  }
};

// Delete course
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if course is being used in timetables
    const Timetable = require('../models/Timetable');
    const timetableCount = await Timetable.countDocuments({ courseId: req.params.id });
    
    if (timetableCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete course. It is being used in timetables.',
        timetableCount
      });
    }

    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// Get courses by department
exports.getCoursesByDepartment = async (req, res, next) => {
  try {
    const { department } = req.params;
    const { semester, academicYear } = req.query;
    
    const filter = { department };
    if (semester) filter.semester = parseInt(semester);
    if (academicYear) filter.academicYear = academicYear;
    
    const courses = await Course.find(filter)
      .populate('prerequisites', 'courseCode title')
      .sort({ semester: 1, courseCode: 1 });
    
    res.json(courses);
  } catch (err) {
    next(err);
  }
};

// Get elective courses
exports.getElectiveCourses = async (req, res, next) => {
  try {
    const { department, semester, academicYear } = req.query;
    
    const filter = { elective: true };
    if (department) filter.department = department;
    if (semester) filter.semester = parseInt(semester);
    if (academicYear) filter.academicYear = academicYear;
    
    const courses = await Course.find(filter)
      .populate('prerequisites', 'courseCode title')
      .sort({ courseCode: 1 });
    
    res.json(courses);
  } catch (err) {
    next(err);
  }
};

// Get skill-based courses
exports.getSkillBasedCourses = async (req, res, next) => {
  try {
    const { department, academicYear } = req.query;
    
    const filter = { skillBased: true };
    if (department) filter.department = department;
    if (academicYear) filter.academicYear = academicYear;
    
    const courses = await Course.find(filter)
      .populate('prerequisites', 'courseCode title')
      .sort({ courseCode: 1 });
    
    res.json(courses);
  } catch (err) {
    next(err);
  }
};

// Get multidisciplinary courses
exports.getMultidisciplinaryCourses = async (req, res, next) => {
  try {
    const { academicYear } = req.query;
    
    const filter = { multidisciplinary: true };
    if (academicYear) filter.academicYear = academicYear;
    
    const courses = await Course.find(filter)
      .populate('prerequisites', 'courseCode title')
      .sort({ courseCode: 1 });
    
    res.json(courses);
  } catch (err) {
    next(err);
  }
};

// Get multidisciplinary course statistics
exports.getMultidisciplinaryStatistics = async (req, res, next) => {
  try {
    const { academicYear } = req.query;
    
    const filter = { multidisciplinary: true };
    if (academicYear) filter.academicYear = academicYear;
    
    // Get multidisciplinary courses
    const courses = await Course.find(filter);
    
    // Get departments with multidisciplinary courses
    const departments = [...new Set(courses.map(course => course.department))];
    
    // Get skill-based multidisciplinary courses
    const skillBasedCourses = courses.filter(course => course.skillBased);
    
    // Calculate statistics
    const statistics = {
      totalMultidisciplinaryCourses: courses.length,
      departmentsOffering: departments,
      departmentCount: departments.length,
      skillBasedCount: skillBasedCourses.length,
      averageCredits: courses.length > 0 ? 
        courses.reduce((sum, course) => sum + course.credits, 0) / courses.length : 0,
      byDepartment: departments.map(dept => ({
        department: dept,
        count: courses.filter(course => course.department === dept).length
      }))
    };
    
    res.json(statistics);
  } catch (err) {
    next(err);
  }
};

// Get course statistics
exports.getCourseStatistics = async (req, res, next) => {
  try {
    const stats = await Course.aggregate([
      {
        $group: {
          _id: null,
          totalCourses: { $sum: 1 },
          totalCredits: { $sum: '$credits' },
          electiveCourses: { $sum: { $cond: ['$elective', 1, 0] } },
          skillBasedCourses: { $sum: { $cond: ['$skillBased', 1, 0] } },
          multidisciplinaryCourses: { $sum: { $cond: ['$multidisciplinary', 1, 0] } },
          avgCredits: { $avg: '$credits' }
        }
      }
    ]);

    const departmentStats = await Course.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
          totalCredits: { $sum: '$credits' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      overall: stats[0] || {
        totalCourses: 0,
        totalCredits: 0,
        electiveCourses: 0,
        skillBasedCourses: 0,
        multidisciplinaryCourses: 0,
        avgCredits: 0
      },
      byDepartment: departmentStats
    });
  } catch (err) {
    next(err);
  }
};
