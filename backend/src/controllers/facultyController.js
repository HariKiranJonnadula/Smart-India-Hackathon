const Faculty = require('../models/Faculty');
const { validationResult } = require('express-validator');

// Get all faculty with filtering and pagination
exports.getFaculty = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      department, 
      designation,
      multidisciplinary,
      search 
    } = req.query;

    const filter = {};
    if (department) filter.department = department;
    if (designation) filter.designation = designation;
    if (multidisciplinary !== undefined) filter.multidisciplinary = multidisciplinary === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { specialization: { $in: [new RegExp(search, 'i')] } },
        { subjects: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const faculty = await Faculty.find(filter)
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Faculty.countDocuments(filter);

    res.json({
      faculty,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (err) {
    next(err);
  }
};

// Get faculty by ID
exports.getFacultyById = async (req, res, next) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }
    
    res.json(faculty);
  } catch (err) {
    next(err);
  }
};

// Create new faculty
exports.createFaculty = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const faculty = new Faculty(req.body);
    await faculty.save();
    
    res.status(201).json({
      message: 'Faculty created successfully',
      faculty
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: 'Email already exists',
        field: 'email'
      });
    }
    next(err);
  }
};

// Update faculty
exports.updateFaculty = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const faculty = await Faculty.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }
    
    res.json({
      message: 'Faculty updated successfully',
      faculty
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: 'Email already exists',
        field: 'email'
      });
    }
    next(err);
  }
};

// Delete faculty
exports.deleteFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }

    // Check if faculty is being used in timetables
    const Timetable = require('../models/Timetable');
    const timetableCount = await Timetable.countDocuments({ facultyId: req.params.id });
    
    if (timetableCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete faculty. They are assigned to timetables.',
        timetableCount
      });
    }

    await Faculty.findByIdAndDelete(req.params.id);
    res.json({ message: 'Faculty deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// Get faculty by department
exports.getFacultyByDepartment = async (req, res, next) => {
  try {
    const { department } = req.params;
    const { designation, multidisciplinary } = req.query;
    
    const filter = { department };
    if (designation) filter.designation = designation;
    if (multidisciplinary !== undefined) filter.multidisciplinary = multidisciplinary === 'true';
    
    const faculty = await Faculty.find(filter)
      .sort({ name: 1 });
    
    res.json(faculty);
  } catch (err) {
    next(err);
  }
};

// Get faculty by subject expertise
exports.getFacultyBySubject = async (req, res, next) => {
  try {
    const { subject } = req.params;
    
    const faculty = await Faculty.find({ 
      subjects: { $in: [new RegExp(subject, 'i')] } 
    }).sort({ name: 1 });
    
    res.json(faculty);
  } catch (err) {
    next(err);
  }
};

// Get multidisciplinary faculty
exports.getMultidisciplinaryFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.find({ multidisciplinary: true })
      .sort({ name: 1 });
    
    res.json(faculty);
  } catch (err) {
    next(err);
  }
};

// Update faculty availability
exports.updateAvailability = async (req, res, next) => {
  try {
    const { availability } = req.body;
    
    const faculty = await Faculty.findByIdAndUpdate(
      req.params.id,
      { availability },
      { new: true, runValidators: true }
    );
    
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }
    
    res.json({
      message: 'Availability updated successfully',
      faculty
    });
  } catch (err) {
    next(err);
  }
};

// Get faculty workload
exports.getFacultyWorkload = async (req, res, next) => {
  try {
    const { academicYear, semester } = req.query;
    
    const Timetable = require('../models/Timetable');
    
    const workload = await Timetable.aggregate([
      {
        $match: {
          ownerModel: 'Faculty',
          ...(academicYear && { academicYear }),
          ...(semester && { semester: parseInt(semester) })
        }
      },
      {
        $group: {
          _id: '$facultyId',
          totalHours: { $sum: 1 },
          courses: { $addToSet: '$courseId' },
          days: { $addToSet: '$day' }
        }
      },
      {
        $lookup: {
          from: 'faculties',
          localField: '_id',
          foreignField: '_id',
          as: 'faculty'
        }
      },
      {
        $unwind: '$faculty'
      },
      {
        $project: {
          facultyId: '$_id',
          facultyName: '$faculty.name',
          department: '$faculty.department',
          totalHours: 1,
          courseCount: { $size: '$courses' },
          workingDays: { $size: '$days' },
          maxHours: '$faculty.maxHoursPerWeek',
          utilizationPercent: {
            $multiply: [
              { $divide: ['$totalHours', '$faculty.maxHoursPerWeek'] },
              100
            ]
          }
        }
      },
      { $sort: { totalHours: -1 } }
    ]);
    
    res.json(workload);
  } catch (err) {
    next(err);
  }
};

// Get faculty statistics
exports.getFacultyStatistics = async (req, res, next) => {
  try {
    const stats = await Faculty.aggregate([
      {
        $group: {
          _id: null,
          totalFaculty: { $sum: 1 },
          byDesignation: {
            $push: {
              designation: '$designation',
              name: '$name'
            }
          },
          byDepartment: {
            $push: {
              department: '$department',
              name: '$name'
            }
          },
          multidisciplinaryCount: { $sum: { $cond: ['$multidisciplinary', 1, 0] } },
          avgExperience: { $avg: '$experience' }
        }
      }
    ]);

    const departmentStats = await Faculty.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
          avgExperience: { $avg: '$experience' },
          multidisciplinary: { $sum: { $cond: ['$multidisciplinary', 1, 0] } }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const designationStats = await Faculty.aggregate([
      {
        $group: {
          _id: '$designation',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      overall: stats[0] || {
        totalFaculty: 0,
        multidisciplinaryCount: 0,
        avgExperience: 0
      },
      byDepartment: departmentStats,
      byDesignation: designationStats
    });
  } catch (err) {
    next(err);
  }
};

// Search faculty by multiple criteria
exports.searchFaculty = async (req, res, next) => {
  try {
    const { 
      query, 
      department, 
      designation, 
      subjects, 
      experience_min, 
      experience_max,
      multidisciplinary 
    } = req.query;

    const filter = {};
    
    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { specialization: { $in: [new RegExp(query, 'i')] } },
        { researchAreas: { $in: [new RegExp(query, 'i')] } }
      ];
    }
    
    if (department) filter.department = department;
    if (designation) filter.designation = designation;
    if (multidisciplinary !== undefined) filter.multidisciplinary = multidisciplinary === 'true';
    if (subjects) {
      filter.subjects = { $in: subjects.split(',').map(s => new RegExp(s.trim(), 'i')) };
    }
    if (experience_min || experience_max) {
      filter.experience = {};
      if (experience_min) filter.experience.$gte = parseInt(experience_min);
      if (experience_max) filter.experience.$lte = parseInt(experience_max);
    }

    const faculty = await Faculty.find(filter)
      .sort({ name: 1 });

    res.json(faculty);
  } catch (err) {
    next(err);
  }
};