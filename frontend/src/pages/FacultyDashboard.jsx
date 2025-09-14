import React, { useState, useEffect } from 'react';
import MainLayout from '../components/MainLayout.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useNotification } from '../components/NotificationProvider.jsx';
import DashboardCard from '../components/dashboard/DashboardCard.jsx';
import StatsCard from '../components/dashboard/StatsCard.jsx';
import DashboardChart from '../components/dashboard/DashboardChart.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const FacultyDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [facultyData, setFacultyData] = useState(null);
  const [courseData, setCourseData] = useState([]);
  const [studentData, setStudentData] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const { user } = useAuth();
  const { showNotification } = useNotification();

  useEffect(() => {
    // Simulate fetching faculty data
    const fetchData = async () => {
      try {
        setLoading(true);
        // In a real app, these would be API calls
        // const facultyResponse = await axios.get('/api/faculty/profile');
        // const coursesResponse = await axios.get('/api/faculty/courses');
        // const studentsResponse = await axios.get('/api/faculty/students');
        
        // Mock data for now
        setTimeout(() => {
          setFacultyData({
            name: user?.name || 'Dr. Jane Smith',
            facultyId: user?.id || 'FAC2023005',
            department: 'Computer Science',
            position: 'Associate Professor',
            email: 'jane.smith@university.edu',
            officeHours: 'Mon, Wed 14:00-16:00',
            totalCourses: 4,
            totalStudents: 120,
            upcomingClasses: 3,
            pendingGrades: 25
          });
          
          setCourseData([
            {
              id: 'CS101',
              title: 'Introduction to Programming',
              schedule: 'Mon, Wed 10:00-11:30',
              location: 'Room 301',
              enrolledStudents: 45,
              maxCapacity: 50,
              type: 'Core',
              credits: 3
            },
            {
              id: 'CS202',
              title: 'Data Structures and Algorithms',
              schedule: 'Tue, Thu 13:00-14:30',
              location: 'Room 405',
              enrolledStudents: 38,
              maxCapacity: 40,
              type: 'Core',
              credits: 4
            },
            {
              id: 'CS350',
              title: 'Database Systems',
              schedule: 'Wed, Fri 15:00-16:30',
              location: 'Room 201',
              enrolledStudents: 32,
              maxCapacity: 35,
              type: 'Elective',
              credits: 3
            },
            {
              id: 'MDC001',
              title: 'AI Ethics',
              schedule: 'Thu 16:00-17:30',
              location: 'Room 105',
              enrolledStudents: 25,
              maxCapacity: 30,
              type: 'Multidisciplinary',
              credits: 2
            }
          ]);
          
          setStudentData([
            { id: 'S001', name: 'Alex Johnson', course: 'CS101', grade: 'A-', attendance: '90%', status: 'Active' },
            { id: 'S002', name: 'Maria Garcia', course: 'CS101', grade: 'B+', attendance: '85%', status: 'Active' },
            { id: 'S003', name: 'James Wilson', course: 'CS202', grade: 'A', attendance: '95%', status: 'Active' },
            { id: 'S004', name: 'Emma Davis', course: 'CS202', grade: 'B', attendance: '80%', status: 'Active' },
            { id: 'S005', name: 'Michael Brown', course: 'CS350', grade: 'C+', attendance: '75%', status: 'At Risk' },
            { id: 'S006', name: 'Sophia Lee', course: 'CS350', grade: 'A', attendance: '98%', status: 'Active' },
            { id: 'S007', name: 'David Kim', course: 'MDC001', grade: 'B-', attendance: '82%', status: 'Active' },
            { id: 'S008', name: 'Olivia Martinez', course: 'MDC001', grade: 'A-', attendance: '88%', status: 'Active' }
          ]);
          
          setLoading(false);
        }, 1000);
      } catch (error) {
        showNotification('Failed to load faculty data', 'error');
        setLoading(false);
      }
    };

    fetchData();
  }, [showNotification, user]);

  // Prepare chart data for course distribution
  const courseDistributionData = {
    labels: ['Core', 'Elective', 'Multidisciplinary'],
    datasets: [
      {
        data: [
          courseData.filter(course => course.type === 'Core').length,
          courseData.filter(course => course.type === 'Elective').length,
          courseData.filter(course => course.type === 'Multidisciplinary').length,
        ],
        backgroundColor: ['#60a5fa', '#4ade80', '#f472b6'],
        borderColor: ['#3b82f6', '#22c55e', '#ec4899'],
        borderWidth: 1,
      },
    ],
  };

  // Prepare chart data for student performance
  const studentPerformanceData = {
    labels: ['A', 'B', 'C', 'D', 'F'],
    datasets: [
      {
        label: 'Grade Distribution',
        data: [
          studentData.filter(student => student.grade.startsWith('A')).length,
          studentData.filter(student => student.grade.startsWith('B')).length,
          studentData.filter(student => student.grade.startsWith('C')).length,
          studentData.filter(student => student.grade.startsWith('D')).length,
          studentData.filter(student => student.grade.startsWith('F')).length,
        ],
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  // Define tabs for the dashboard
  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'courses', label: 'Courses', icon: '📚' },
    { id: 'students', label: 'Students', icon: '👨‍🎓' },
    { id: 'timetable', label: 'Timetable', icon: '📅' },
  ];

  if (loading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      </MainLayout>
    );
  }

  // Function to render content based on active tab
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard 
                title="Total Courses" 
                value={facultyData.totalCourses} 
                icon="📚" 
                color="blue" 
              />
              <StatsCard 
                title="Total Students" 
                value={facultyData.totalStudents} 
                icon="👨‍🎓" 
                color="green" 
              />
              <StatsCard 
                title="Upcoming Classes" 
                value={facultyData.upcomingClasses} 
                icon="📅" 
                color="purple" 
              />
              <StatsCard 
                title="Pending Grades" 
                value={facultyData.pendingGrades} 
                icon="📝" 
                color="amber" 
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DashboardCard title="Course Distribution" icon="📊">
                <DashboardChart 
                  type="pie" 
                  data={courseDistributionData} 
                  height={250} 
                />
              </DashboardCard>
              
              <DashboardCard title="Student Performance" icon="📈">
                <DashboardChart 
                  type="bar" 
                  data={studentPerformanceData} 
                  height={250} 
                />
              </DashboardCard>
            </div>

            {/* Recent Activity */}
            <DashboardCard title="Recent Activity" icon="🔔">
              <div className="space-y-4">
                <div className="flex items-start p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-500 dark:text-blue-300 mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium dark:text-white">New assignment submissions for CS101</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">15 new submissions need grading</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-start p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center text-green-500 dark:text-green-300 mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium dark:text-white">CS202 grades published</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Midterm grades are now visible to students</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Yesterday</p>
                  </div>
                </div>
              </div>
            </DashboardCard>
          </div>
        );
      case 'courses':
        return (
          <DashboardCard title="Course Management" icon="📚" fullWidth>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Course</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Schedule</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Location</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Enrollment</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                  {courseData.map((course, index) => (
                    <tr key={course.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{course.title}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{course.id}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{course.schedule}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{course.location}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {course.enrolledStudents}/{course.maxCapacity}
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                          <div 
                            className="bg-blue-500 h-2 rounded-full" 
                            style={{ width: `${(course.enrolledStudents / course.maxCapacity) * 100}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${course.type === 'Core' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : course.type === 'Elective' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200'}`}>
                          {course.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-3">Edit</button>
                        <button className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300">View Students</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DashboardCard>
        );
      case 'students':
        return (
          <DashboardCard title="Student Management" icon="👨‍🎓" fullWidth>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Student</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Course</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Grade</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Attendance</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                  {studentData.map((student, index) => (
                    <tr key={student.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                            {student.name.charAt(0)}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{student.name}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{student.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{student.course}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{student.grade}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{student.attendance}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${student.status === 'Active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-3">Update Grade</button>
                        <button className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300">View Details</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DashboardCard>
        );
      case 'timetable':
        return (
          <DashboardCard title="Weekly Timetable" icon="📅" fullWidth>
            <div className="grid grid-cols-6 gap-4">
              <div className="col-span-1 bg-gray-50 dark:bg-gray-800 p-2 text-center font-medium">Time</div>
              <div className="col-span-1 bg-gray-50 dark:bg-gray-800 p-2 text-center font-medium">Monday</div>
              <div className="col-span-1 bg-gray-50 dark:bg-gray-800 p-2 text-center font-medium">Tuesday</div>
              <div className="col-span-1 bg-gray-50 dark:bg-gray-800 p-2 text-center font-medium">Wednesday</div>
              <div className="col-span-1 bg-gray-50 dark:bg-gray-800 p-2 text-center font-medium">Thursday</div>
              <div className="col-span-1 bg-gray-50 dark:bg-gray-800 p-2 text-center font-medium">Friday</div>
              
              {/* 9:00 - 10:30 */}
              <div className="col-span-1 p-2 text-sm text-gray-500 dark:text-gray-400">9:00 - 10:30</div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              
              {/* 10:00 - 11:30 */}
              <div className="col-span-1 p-2 text-sm text-gray-500 dark:text-gray-400">10:00 - 11:30</div>
              <div className="col-span-1 p-2 bg-blue-100 dark:bg-blue-900 rounded text-xs">
                <p className="font-medium text-blue-800 dark:text-blue-200">CS101</p>
                <p className="text-blue-600 dark:text-blue-300">Room 301</p>
              </div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2 bg-blue-100 dark:bg-blue-900 rounded text-xs">
                <p className="font-medium text-blue-800 dark:text-blue-200">CS101</p>
                <p className="text-blue-600 dark:text-blue-300">Room 301</p>
              </div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              
              {/* 12:00 - 13:30 */}
              <div className="col-span-1 p-2 text-sm text-gray-500 dark:text-gray-400">12:00 - 13:30</div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              
              {/* 13:00 - 14:30 */}
              <div className="col-span-1 p-2 text-sm text-gray-500 dark:text-gray-400">13:00 - 14:30</div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2 bg-blue-100 dark:bg-blue-900 rounded text-xs">
                <p className="font-medium text-blue-800 dark:text-blue-200">CS202</p>
                <p className="text-blue-600 dark:text-blue-300">Room 405</p>
              </div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2 bg-blue-100 dark:bg-blue-900 rounded text-xs">
                <p className="font-medium text-blue-800 dark:text-blue-200">CS202</p>
                <p className="text-blue-600 dark:text-blue-300">Room 405</p>
              </div>
              <div className="col-span-1 p-2"></div>
              
              {/* 14:00 - 15:30 */}
              <div className="col-span-1 p-2 text-sm text-gray-500 dark:text-gray-400">14:00 - 15:30</div>
              <div className="col-span-1 p-2 bg-green-100 dark:bg-green-900 rounded text-xs">
                <p className="font-medium text-green-800 dark:text-green-200">Office Hours</p>
                <p className="text-green-600 dark:text-green-300">Office 210</p>
              </div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2 bg-green-100 dark:bg-green-900 rounded text-xs">
                <p className="font-medium text-green-800 dark:text-green-200">Office Hours</p>
                <p className="text-green-600 dark:text-green-300">Office 210</p>
              </div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              
              {/* 15:00 - 16:30 */}
              <div className="col-span-1 p-2 text-sm text-gray-500 dark:text-gray-400">15:00 - 16:30</div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2 bg-purple-100 dark:bg-purple-900 rounded text-xs">
                <p className="font-medium text-purple-800 dark:text-purple-200">CS350</p>
                <p className="text-purple-600 dark:text-purple-300">Room 201</p>
              </div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2 bg-purple-100 dark:bg-purple-900 rounded text-xs">
                <p className="font-medium text-purple-800 dark:text-purple-200">CS350</p>
                <p className="text-purple-600 dark:text-purple-300">Room 201</p>
              </div>
              
              {/* 16:00 - 17:30 */}
              <div className="col-span-1 p-2 text-sm text-gray-500 dark:text-gray-400">16:00 - 17:30</div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2"></div>
              <div className="col-span-1 p-2 bg-pink-100 dark:bg-pink-900 rounded text-xs">
                <p className="font-medium text-pink-800 dark:text-pink-200">MDC001</p>
                <p className="text-pink-600 dark:text-pink-300">Room 105</p>
              </div>
              <div className="col-span-1 p-2"></div>
            </div>
          </DashboardCard>
        );
      default:
        return <div>Select a tab</div>;
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 p-6">
        {/* Header with welcome message and faculty info */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Welcome, {facultyData.name}!</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">{facultyData.position}, {facultyData.department}</p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center space-x-2">
            <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
              {facultyData.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{facultyData.facultyId}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{facultyData.email}</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
                  }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {renderTabContent()}
      </div>
    </MainLayout>
  );
};

export default FacultyDashboard;
