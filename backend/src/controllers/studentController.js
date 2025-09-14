const User = require('../models/User');
const Course = require('../models/Course');

// Get all students
exports.getAllStudents = async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-passwordHash')
      .populate('selectedCourses electives');
    res.json(students);
  } catch (err) {
    next(err);
  }
};

// Get available multidisciplinary courses for a student
exports.getAvailableMultidisciplinaryCourses = async (req, res, next) => {
  try {
    // Get student information from token
    const studentId = req.user.id;
    const student = await User.findOne({ _id: studentId, role: 'student' })
      .populate('selectedCourses crossDepartmentCourses');
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Get all multidisciplinary courses from departments other than student's department
    const allMultidisciplinaryCourses = await Course.find({ 
      multidisciplinary: true,
      department: { $ne: student.department } // Different from student's department
    });
    
    // Filter out courses that the student has already selected
    const selectedMultidisciplinaryIds = student.crossDepartmentCourses.map(course => course._id.toString());
    const availableMultidisciplinaryCourses = allMultidisciplinaryCourses.filter(course => 
      !selectedMultidisciplinaryIds.includes(course._id.toString())
    );
    
    // Check prerequisites for each available multidisciplinary course
    const coursesWithPrereqStatus = await Promise.all(availableMultidisciplinaryCourses.map(async (course) => {
      let prerequisitesMet = true;
      let missingPrerequisites = [];
      
      if (course.prerequisites && course.prerequisites.length > 0) {
        // Get all courses the student has completed
        const completedCourseIds = student.completedCourses?.map(c => c.toString()) || [];
        
        // Check if all prerequisites are met
        for (const prereqId of course.prerequisites) {
          if (!completedCourseIds.includes(prereqId.toString())) {
            prerequisitesMet = false;
            const prereqCourse = await Course.findById(prereqId);
            if (prereqCourse) {
              missingPrerequisites.push({
                _id: prereqCourse._id,
                courseCode: prereqCourse.courseCode,
                title: prereqCourse.title
              });
            }
          }
        }
      }
      
      return {
        ...course.toObject(),
        prerequisitesMet,
        missingPrerequisites
      };
    }));
    
    res.json(coursesWithPrereqStatus);
  } catch (err) {
    next(err);
  }
};

// Student selects multidisciplinary courses
exports.selectMultidisciplinaryCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user.id;
    
    // Validate student exists
    const student = await User.findOne({ _id: studentId, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Validate course exists and is multidisciplinary
    const course = await Course.findOne({ _id: courseId, multidisciplinary: true });
    if (!course) {
      return res.status(404).json({ message: 'Multidisciplinary course not found' });
    }
    
    // Check if course is from a different department
    if (course.department === student.department) {
      return res.status(400).json({ 
        message: 'Course must be from a different department for multidisciplinary selection' 
      });
    }
    
    // Check if student already selected this course
    if (student.crossDepartmentCourses && student.crossDepartmentCourses.includes(courseId)) {
      return res.status(400).json({ message: 'Multidisciplinary course already selected' });
    }
    
    // Check prerequisites
    if (course.prerequisites && course.prerequisites.length > 0) {
      const completedCourseIds = student.completedCourses?.map(c => c.toString()) || [];
      const missingPrereqs = [];
      
      for (const prereqId of course.prerequisites) {
        if (!completedCourseIds.includes(prereqId.toString())) {
          const prereqCourse = await Course.findById(prereqId);
          if (prereqCourse) {
            missingPrereqs.push(prereqCourse.courseCode);
          }
        }
      }
      
      if (missingPrereqs.length > 0) {
        return res.status(400).json({ 
          message: 'Prerequisites not met', 
          missingPrerequisites: missingPrereqs 
        });
      }
    }
    
    // Check if the course is skill-based and update skill-based credits
    let updatedSkillBasedCredits = student.skillBasedCredits || 0;
    if (course.skillBased) {
      updatedSkillBasedCredits += course.credits;
    }
    
    // Add course to student's cross-department courses
    if (!student.crossDepartmentCourses) {
      student.crossDepartmentCourses = [];
    }
    student.crossDepartmentCourses.push(courseId);
    
    // Update student's multidisciplinary status and skill-based credits
    student.multidisciplinary = true;
    student.skillBasedCredits = updatedSkillBasedCredits;
    
    await student.save();
    
    res.json({
      message: 'Multidisciplinary course selected successfully',
      course: {
        _id: course._id,
        courseCode: course.courseCode,
        title: course.title,
        credits: course.credits,
        department: course.department,
        skillBased: course.skillBased
      },
      updatedSkillBasedCredits
    });
  } catch (err) {
    next(err);
  }
};

// Get student by ID
exports.getStudentById = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' })
      .select('-passwordHash')
      .populate('selectedCourses electives');
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json(student);
  } catch (err) {
    next(err);
  }
};

// Create new student
exports.createStudent = async (req, res, next) => {
  try {
    const { name, email, password, department, semester, academicYear, phone, address } = req.body;
    
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already in use' });
    }
    
    // Generate student ID (example: S-2023-001)
    const year = new Date().getFullYear();
    const lastStudent = await User.findOne({ role: 'student', studentId: { $regex: `S-${year}` } })
      .sort({ studentId: -1 });
    
    let studentId;
    if (lastStudent && lastStudent.studentId) {
      const lastNumber = parseInt(lastStudent.studentId.split('-')[2]);
      studentId = `S-${year}-${(lastNumber + 1).toString().padStart(3, '0')}`;
    } else {
      studentId = `S-${year}-001`;
    }
    
    // Create new student
    const student = new User({
      name,
      email,
      passwordHash: require('bcryptjs').hashSync(password, 10),
      role: 'student',
      studentId,
      department,
      semester,
      academicYear,
      phone,
      address,
      enrollmentYear: year
    });
    
    await student.save();
    res.status(201).json({ 
      message: 'Student created successfully',
      student: {
        _id: student._id,
        name: student.name,
        email: student.email,
        studentId: student.studentId
      }
    });
  } catch (err) {
    next(err);
  }
};

// Update student
exports.updateStudent = async (req, res, next) => {
  try {
    const { name, department, semester, academicYear, phone, address } = req.body;
    
    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
      { name, department, semester, academicYear, phone, address },
      { new: true, runValidators: true }
    ).select('-passwordHash');
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json({
      message: 'Student updated successfully',
      student
    });
  } catch (err) {
    next(err);
  }
};

// Delete student
exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await User.findOneAndDelete({ _id: req.params.id, role: 'student' });
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// Enroll student in courses
exports.enrollCourses = async (req, res, next) => {
  try {
    const { courseIds } = req.body;
    
    if (!courseIds || !Array.isArray(courseIds)) {
      return res.status(400).json({ message: 'Course IDs must be provided as an array' });
    }
    
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Validate courses exist
    const courses = await Course.find({ _id: { $in: courseIds } });
    
    if (courses.length !== courseIds.length) {
      return res.status(400).json({ message: 'One or more course IDs are invalid' });
    }
    
    // Calculate total credits
    const totalCredits = courses.reduce((sum, course) => sum + course.credits, 0);
    
    if (totalCredits > student.creditLimit) {
      return res.status(400).json({ 
        message: `Credit limit exceeded. Maximum: ${student.creditLimit}, Requested: ${totalCredits}` 
      });
    }
    
    // Update student's selected courses
    student.selectedCourses = courseIds;
    student.currentCredits = totalCredits;
    
    await student.save();
    
    res.json({
      message: 'Student enrolled in courses successfully',
      selectedCourses: courseIds,
      totalCredits
    });
  } catch (err) {
    next(err);
  }
};

// Get student timetable
exports.getStudentTimetable = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Get timetable entries for the student's courses
    const timetable = await require('../models/Timetable').find({
      ownerId: student._id,
      ownerModel: 'User'
    }).populate('courseId facultyId roomId');
    
    res.json(timetable);
  } catch (err) {
    next(err);
  }
};

// Get available electives for a student
exports.getAvailableElectives = async (req, res, next) => {
  try {
    // Get student information from token
    const studentId = req.user.id;
    const student = await User.findOne({ _id: studentId, role: 'student' })
      .populate('selectedCourses electives');
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Get all elective courses
    const allElectives = await Course.find({ elective: true });
    
    // Filter out courses that the student has already selected
    const selectedElectiveIds = student.electives.map(course => course._id.toString());
    const availableElectives = allElectives.filter(course => 
      !selectedElectiveIds.includes(course._id.toString())
    );
    
    // Check prerequisites for each available elective
    const electivesWithPrereqStatus = await Promise.all(availableElectives.map(async (elective) => {
      let prerequisitesMet = true;
      let missingPrerequisites = [];
      
      if (elective.prerequisites && elective.prerequisites.length > 0) {
        // Get all courses the student has completed
        const completedCourseIds = student.completedCourses?.map(c => c.toString()) || [];
        
        // Check if all prerequisites are met
        for (const prereqId of elective.prerequisites) {
          if (!completedCourseIds.includes(prereqId.toString())) {
            prerequisitesMet = false;
            const prereqCourse = await Course.findById(prereqId);
            if (prereqCourse) {
              missingPrerequisites.push({
                _id: prereqCourse._id,
                courseCode: prereqCourse.courseCode,
                title: prereqCourse.title
              });
            }
          }
        }
      }
      
      return {
        ...elective.toObject(),
        prerequisitesMet,
        missingPrerequisites
      };
    }));
    
    res.json(electivesWithPrereqStatus);
  } catch (err) {
    next(err);
  }
};

// Student selects electives
exports.selectElectives = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user.id;
    
    // Validate student exists
    const student = await User.findOne({ _id: studentId, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Validate course exists and is an elective
    const course = await Course.findOne({ _id: courseId, elective: true });
    if (!course) {
      return res.status(404).json({ message: 'Elective course not found' });
    }
    
    // Check if student already selected this elective
    if (student.electives && student.electives.includes(courseId)) {
      return res.status(400).json({ message: 'Elective already selected' });
    }
    
    // Check prerequisites
    if (course.prerequisites && course.prerequisites.length > 0) {
      const completedCourseIds = student.completedCourses?.map(c => c.toString()) || [];
      const missingPrereqs = [];
      
      for (const prereqId of course.prerequisites) {
        if (!completedCourseIds.includes(prereqId.toString())) {
          const prereqCourse = await Course.findById(prereqId);
          if (prereqCourse) {
            missingPrereqs.push(prereqCourse.courseCode);
          }
        }
      }
      
      if (missingPrereqs.length > 0) {
        return res.status(400).json({ 
          message: 'Prerequisites not met', 
          missingPrerequisites: missingPrereqs 
        });
      }
    }
    
    // Check credit limit
    const currentElectiveCredits = student.electives ? 
      (await Course.find({ _id: { $in: student.electives } })).reduce((sum, c) => sum + c.credits, 0) : 0;
    
    if (currentElectiveCredits + course.credits > student.electiveCreditLimit) {
      return res.status(400).json({ 
        message: `Elective credit limit exceeded. Maximum: ${student.electiveCreditLimit}, Current: ${currentElectiveCredits}, Requested: ${course.credits}` 
      });
    }
    
    // Add elective to student's selected electives
    if (!student.electives) {
      student.electives = [];
    }
    student.electives.push(courseId);
    await student.save();
    
    res.json({
      message: 'Elective selected successfully',
      course: {
        _id: course._id,
        courseCode: course.courseCode,
        title: course.title,
        credits: course.credits
      }
    });
  } catch (err) {
    next(err);
  }
};