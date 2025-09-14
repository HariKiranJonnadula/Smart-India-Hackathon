const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Room = require('../models/Room');
const Timetable = require('../models/Timetable');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/timetable';

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Faculty.deleteMany({});
    await Room.deleteMany({});
    await Timetable.deleteMany({});

    const hashedPassword = await bcrypt.hash('password123', 10);

    // Seed Users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@timetable.edu',
        passwordHash: hashedPassword,
        role: 'admin'
      },
      {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@timetable.edu',
        passwordHash: hashedPassword,
        role: 'faculty',
        studentId: 'FAC001',
        department: 'Computer Science',
        phone: '+1-555-0101',
        address: '123 Faculty Lane'
      },
      {
        name: 'Dr. Michael Chen',
        email: 'michael.chen@timetable.edu',
        passwordHash: hashedPassword,
        role: 'faculty',
        studentId: 'FAC002',
        department: 'Mathematics',
        phone: '+1-555-0102',
        address: '456 Professor Street'
      },
      {
        name: 'John Smith',
        email: 'john.smith@student.edu',
        passwordHash: hashedPassword,
        role: 'student',
        studentId: 'STU001',
        department: 'Computer Science',
        semester: 3,
        academicYear: '2024',
        enrollmentYear: 2022,
        phone: '+1-555-1001',
        address: '100 Student Dorm',
        selectedCourses: [],
        creditLimit: 24,
        currentCredits: 0,
        multidisciplinary: true,
        electiveCreditsRequired: 6,
        cgpa: 8.5,
        attendance: 95,
        academicStatus: 'active'
      },
      {
        name: 'Alice Johnson',
        email: 'alice.johnson@student.edu',
        passwordHash: hashedPassword,
        role: 'student',
        studentId: 'STU002',
        department: 'Mathematics',
        semester: 5,
        academicYear: '2024',
        enrollmentYear: 2020,
        phone: '+1-555-1002',
        address: '101 Student Dorm',
        selectedCourses: [],
        creditLimit: 24,
        currentCredits: 0,
        multidisciplinary: false,
        electiveCreditsRequired: 6,
        cgpa: 9.2,
        attendance: 98,
        academicStatus: 'active'
      }
    ]);

    // Seed Faculty
    const faculty = await Faculty.create([
      {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@timetable.edu',
        department: 'Computer Science',
        subjects: ['Data Structures', 'Algorithms', 'Machine Learning', 'Database Systems'],
        availability: [
          { day: 'Monday', timeSlots: ['09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00'] },
          { day: 'Tuesday', timeSlots: ['09:00-10:00', '10:00-11:00', '14:00-15:00', '15:00-16:00'] },
          { day: 'Wednesday', timeSlots: ['09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00'] },
          { day: 'Thursday', timeSlots: ['09:00-10:00', '10:00-11:00', '14:00-15:00', '15:00-16:00'] },
          { day: 'Friday', timeSlots: ['09:00-10:00', '10:00-11:00', '11:00-12:00'] }
        ],
        maxHoursPerWeek: 20,
        preferredTimeSlots: ['09:00-10:00', '10:00-11:00'],
        qualifications: ['PhD Computer Science', 'MSc Data Science'],
        experience: 8,
        designation: 'Associate Professor',
        specialization: ['Machine Learning', 'Data Science', 'Algorithms'],
        multidisciplinary: true,
        skillBasedModules: ['Python Programming', 'Data Analysis', 'Machine Learning'],
        researchAreas: ['Artificial Intelligence', 'Machine Learning', 'Data Mining'],
        phone: '+1-555-0101',
        office: 'CS-201'
      },
      {
        name: 'Dr. Michael Chen',
        email: 'michael.chen@timetable.edu',
        department: 'Mathematics',
        subjects: ['Calculus', 'Linear Algebra', 'Statistics', 'Discrete Mathematics'],
        availability: [
          { day: 'Monday', timeSlots: ['08:00-09:00', '09:00-10:00', '10:00-11:00', '13:00-14:00', '14:00-15:00'] },
          { day: 'Tuesday', timeSlots: ['08:00-09:00', '09:00-10:00', '13:00-14:00', '14:00-15:00'] },
          { day: 'Wednesday', timeSlots: ['08:00-09:00', '09:00-10:00', '10:00-11:00', '13:00-14:00'] },
          { day: 'Thursday', timeSlots: ['08:00-09:00', '09:00-10:00', '13:00-14:00', '14:00-15:00'] },
          { day: 'Friday', timeSlots: ['08:00-09:00', '09:00-10:00', '10:00-11:00'] }
        ],
        maxHoursPerWeek: 18,
        preferredTimeSlots: ['08:00-09:00', '09:00-10:00'],
        qualifications: ['PhD Mathematics', 'MSc Applied Mathematics'],
        experience: 12,
        designation: 'Professor',
        specialization: ['Applied Mathematics', 'Statistics', 'Numerical Analysis'],
        multidisciplinary: true,
        skillBasedModules: ['Statistical Analysis', 'Mathematical Modeling'],
        researchAreas: ['Applied Mathematics', 'Statistics', 'Mathematical Modeling'],
        phone: '+1-555-0102',
        office: 'MATH-301'
      }
    ]);

    // Seed Courses
    const courses = await Course.create([
      {
        courseCode: 'CS101',
        title: 'Introduction to Computer Science',
        credits: 4,
        elective: false,
        mandatory: true,
        department: 'Computer Science',
        prerequisites: [],
        maxStudents: 50,
        minStudents: 10,
        duration: 3,
        labRequired: true,
        roomType: 'lecture',
        skillBased: false,
        multidisciplinary: false,
        semester: 1,
        academicYear: '2024',
        description: 'Fundamental concepts of computer science and programming',
        learningOutcomes: [
          'Understand basic programming concepts',
          'Learn problem-solving techniques',
          'Introduction to algorithms and data structures'
        ],
        assessmentPattern: { internal: 30, external: 70 }
      },
      {
        courseCode: 'CS102',
        title: 'Data Structures and Algorithms',
        credits: 4,
        elective: false,
        mandatory: true,
        department: 'Computer Science',
        prerequisites: ['CS101'],
        maxStudents: 45,
        minStudents: 10,
        duration: 3,
        labRequired: true,
        roomType: 'lecture',
        skillBased: false,
        multidisciplinary: false,
        semester: 2,
        academicYear: '2024',
        description: 'Advanced data structures and algorithm design',
        learningOutcomes: [
          'Master fundamental data structures',
          'Design efficient algorithms',
          'Analyze algorithm complexity'
        ],
        assessmentPattern: { internal: 30, external: 70 }
      },
      {
        courseCode: 'CS201',
        title: 'Machine Learning',
        credits: 3,
        elective: true,
        mandatory: false,
        department: 'Computer Science',
        prerequisites: ['CS102'],
        maxStudents: 40,
        minStudents: 5,
        duration: 2,
        labRequired: true,
        roomType: 'lab',
        skillBased: true,
        multidisciplinary: true,
        semester: 3,
        academicYear: '2024',
        description: 'Introduction to machine learning algorithms and applications',
        learningOutcomes: [
          'Understand ML algorithms',
          'Implement ML models',
          'Apply ML to real-world problems'
        ],
        assessmentPattern: { internal: 40, external: 60 }
      },
      {
        courseCode: 'MATH101',
        title: 'Calculus I',
        credits: 4,
        elective: false,
        mandatory: true,
        department: 'Mathematics',
        prerequisites: [],
        maxStudents: 60,
        minStudents: 15,
        duration: 3,
        labRequired: false,
        roomType: 'lecture',
        skillBased: false,
        multidisciplinary: true,
        semester: 1,
        academicYear: '2024',
        description: 'Differential and integral calculus',
        learningOutcomes: [
          'Master calculus concepts',
          'Solve calculus problems',
          'Apply calculus to real-world problems'
        ],
        assessmentPattern: { internal: 30, external: 70 }
      },
      {
        courseCode: 'MATH102',
        title: 'Linear Algebra',
        credits: 3,
        elective: false,
        mandatory: true,
        department: 'Mathematics',
        prerequisites: ['MATH101'],
        maxStudents: 50,
        minStudents: 15,
        duration: 2,
        labRequired: false,
        roomType: 'lecture',
        skillBased: false,
        multidisciplinary: true,
        semester: 2,
        academicYear: '2024',
        description: 'Vector spaces, linear transformations, and eigenvalues',
        learningOutcomes: [
          'Understand vector spaces',
          'Solve linear systems',
          'Apply linear algebra concepts'
        ],
        assessmentPattern: { internal: 30, external: 70 }
      },
      {
        courseCode: 'MULTI101',
        title: 'Data Science for Everyone',
        credits: 3,
        elective: true,
        mandatory: false,
        department: 'Computer Science',
        prerequisites: [],
        maxStudents: 50,
        minStudents: 10,
        duration: 2,
        labRequired: true,
        roomType: 'workshop',
        skillBased: true,
        multidisciplinary: true,
        semester: 2,
        academicYear: '2024',
        description: 'Introduction to data science for students from all disciplines',
        learningOutcomes: [
          'Understand data science concepts',
          'Use data analysis tools',
          'Apply data science methods'
        ],
        assessmentPattern: { internal: 50, external: 50 }
      }
    ]);

    // Seed Rooms
    const rooms = await Room.create([
      {
        roomNumber: 'LH101',
        capacity: 100,
        type: 'lecture',
        department: 'General',
        floor: 1,
        building: 'Main Building',
        equipment: ['Projector', 'Whiteboard', 'Sound System'],
        accessibility: true,
        airConditioned: true,
        multimedia: true,
        internet: true,
        status: 'available'
      },
      {
        roomNumber: 'LH102',
        capacity: 80,
        type: 'lecture',
        department: 'General',
        floor: 1,
        building: 'Main Building',
        equipment: ['Projector', 'Whiteboard'],
        accessibility: true,
        airConditioned: true,
        multimedia: true,
        internet: true,
        status: 'available'
      },
      {
        roomNumber: 'CSL101',
        capacity: 30,
        type: 'lab',
        department: 'Computer Science',
        floor: 1,
        building: 'Computer Science Building',
        equipment: ['Desktop Computers', 'Projector', 'Whiteboard', 'Network Switch'],
        accessibility: true,
        airConditioned: true,
        multimedia: true,
        internet: true,
        status: 'available'
      },
      {
        roomNumber: 'MATH101',
        capacity: 40,
        type: 'lecture',
        department: 'Mathematics',
        floor: 2,
        building: 'Science Building',
        equipment: ['Projector', 'Whiteboard', 'Calculators'],
        accessibility: true,
        airConditioned: false,
        multimedia: true,
        internet: true,
        status: 'available'
      },
      {
        roomNumber: 'WS101',
        capacity: 30,
        type: 'workshop',
        department: 'General',
        floor: 1,
        building: 'Workshop Building',
        equipment: ['Workbenches', 'Tools', 'Projector', 'Whiteboard'],
        accessibility: true,
        airConditioned: false,
        multimedia: true,
        internet: true,
        status: 'available'
      }
    ]);

    // Update students with selected courses
    const students = users.filter(user => user.role === 'student');
    const studentCourses = courses.slice(0, 4); // First 4 courses for students
    
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      const selectedCourses = studentCourses.slice(0, 2 + i); // Different number of courses per student
      student.selectedCourses = selectedCourses.map(course => course._id);
      student.currentCredits = selectedCourses.reduce((sum, course) => sum + course.credits, 0);
      await student.save();
    }

    console.log('✅ Sample data seeded successfully!');
    console.log(`📊 Created:`);
    console.log(`   - ${users.length} users (1 admin, ${faculty.length} faculty, ${students.length} students)`);
    console.log(`   - ${courses.length} courses`);
    console.log(`   - ${faculty.length} faculty members`);
    console.log(`   - ${rooms.length} rooms`);
    console.log(`\n🔑 Login credentials:`);
    console.log(`   Admin: admin@timetable.edu / password123`);
    console.log(`   Faculty: sarah.johnson@timetable.edu / password123`);
    console.log(`   Student: john.smith@student.edu / password123`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seed();
