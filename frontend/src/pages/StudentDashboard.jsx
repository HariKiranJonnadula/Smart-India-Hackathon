import React, { useState, useEffect } from 'react';
import MainLayout from '../components/MainLayout.jsx';
import StudentElectiveSelection from '../components/StudentElectiveSelection.jsx';
import StudentTimetable from '../components/StudentTimetable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useNotification } from '../components/NotificationProvider.jsx';
import { format } from 'date-fns';
import { useAuth } from '../contexts/AuthContext.jsx';
import DashboardCard from '../components/dashboard/DashboardCard.jsx';
import StatsCard from '../components/dashboard/StatsCard.jsx';
import DashboardChart from '../components/dashboard/DashboardChart.jsx';

const StudentDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [multidisciplinaryCourses, setMultidisciplinaryCourses] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const { user } = useAuth();
  const { showNotification } = useNotification();

  useEffect(() => {
    // Simulate fetching student data and multidisciplinary courses
    const fetchData = async () => {
      try {
        setLoading(true);
        // In a real app, these would be API calls
        // const profileResponse = await axios.get('/api/student/profile');
        // const coursesResponse = await axios.get('/api/student/multidisciplinary-courses');
        // setStudentData(profileResponse.data);
        // setMultidisciplinaryCourses(coursesResponse.data);
        
        // Mock data for now
        setTimeout(() => {
          setStudentData({
            name: user?.name || 'John Doe',
            studentId: user?.id || 'STU2023001',
            department: 'Computer Science',
            semester: 'Fall 2023',
            creditsEarned: 45,
            gpa: '3.8',
            nextRegistrationDate: '2023-11-15',
            enrolledCourses: 4,
            completedCredits: 45,
            remainingCredits: 75,
            academicStanding: 'Good Standing'
          });
          
          setMultidisciplinaryCourses([
            {
              id: 'MDC001',
              title: 'Introduction to AI Ethics',
              department: 'Computer Science & Philosophy',
              credits: 3,
              availableSeats: 15,
              totalSeats: 40,
              professor: 'Dr. Sarah Johnson',
              schedule: 'Mon, Wed 10:00-11:30',
              type: 'Interdisciplinary',
              description: 'Explores ethical implications of artificial intelligence systems in society.',
              prerequisites: ['CS101', 'PHIL200'],
              rating: 4.5
            },
            {
              id: 'MDC002',
              title: 'Sustainable Engineering',
              department: 'Engineering & Environmental Science',
              credits: 4,
              availableSeats: 8,
              totalSeats: 30,
              professor: 'Dr. Michael Chen',
              schedule: 'Tue, Thu 13:00-14:30',
              type: 'Skill-based',
              description: 'Focuses on engineering practices that minimize environmental impact.',
              prerequisites: ['ENG201', 'ENV101'],
              rating: 4.2
            },
            {
              id: 'MDC003',
              title: 'Digital Media & Society',
              department: 'Media Studies & Sociology',
              credits: 3,
              availableSeats: 20,
              totalSeats: 50,
              professor: 'Dr. Emily Rodriguez',
              schedule: 'Wed, Fri 15:00-16:30',
              type: 'Interdisciplinary',
              description: 'Examines the impact of digital media on social structures and behaviors.',
              prerequisites: ['SOC101', 'MED200'],
              rating: 4.7
            },
            {
              id: 'MDC004',
              title: 'Bioinformatics',
              department: 'Biology & Computer Science',
              credits: 4,
              availableSeats: 5,
              totalSeats: 25,
              professor: 'Dr. James Wilson',
              schedule: 'Mon, Thu 14:00-15:30',
              type: 'Research-oriented',
              description: 'Application of computational methods to biological data analysis.',
              prerequisites: ['BIO201', 'CS202'],
              rating: 4.0
            }
          ]);
          
          setLoading(false);
        }, 1000);
      } catch (error) {
        showNotification('Failed to load data', 'error');
        setLoading(false);
      }
    };

    fetchData();
  }, [showNotification, user]);

  // Prepare chart data for academic progress
  const academicProgressData = {
    labels: ['Completed', 'In Progress', 'Remaining'],
    datasets: [
      {
        data: [studentData?.completedCredits || 0, studentData?.enrolledCourses * 3 || 0, studentData?.remainingCredits || 0],
        backgroundColor: ['#4ade80', '#60a5fa', '#e5e7eb'],
        borderColor: ['#22c55e', '#3b82f6', '#d1d5db'],
        borderWidth: 1,
      },
    ],
  };

  // Prepare chart data for multidisciplinary course types
  const courseTypeData = {
    labels: ['Interdisciplinary', 'Skill-based', 'Research-oriented'],
    datasets: [
      {
        data: [
          multidisciplinaryCourses.filter(course => course.type === 'Interdisciplinary').length,
          multidisciplinaryCourses.filter(course => course.type === 'Skill-based').length,
          multidisciplinaryCourses.filter(course => course.type === 'Research-oriented').length,
        ],
        backgroundColor: ['#c084fc', '#fb923c', '#38bdf8'],
        borderColor: ['#a855f7', '#f97316', '#0ea5e9'],
        borderWidth: 1,
      },
    ],
  };

  // Define tabs for the dashboard
  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'multidisciplinary', label: 'Multidisciplinary', icon: '🔄' },
    { id: 'schedule', label: 'Schedule', icon: '📅' },
    { id: 'electives', label: 'Electives', icon: '📚' },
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
                title="Student ID" 
                value={studentData.studentId} 
                icon="🆔" 
                color="blue" 
              />
              <StatsCard 
                title="Current GPA" 
                value={studentData.gpa} 
                icon="📈" 
                color="green" 
                subtitle={`${studentData.academicStanding}`}
              />
              <StatsCard 
                title="Credits Earned" 
                value={studentData.creditsEarned} 
                icon="🎓" 
                color="purple" 
              />
              <StatsCard 
                title="Next Registration" 
                value={format(new Date(studentData.nextRegistrationDate), 'MMM d')} 
                icon="📅" 
                color="amber" 
                subtitle={format(new Date(studentData.nextRegistrationDate), 'yyyy')}
              />
            </div>

            {/* Academic Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DashboardCard title="Academic Progress" icon="📊">
                <DashboardChart 
                  type="doughnut" 
                  data={academicProgressData} 
                  height={250} 
                />
              </DashboardCard>
              
              <DashboardCard title="Upcoming Deadlines" icon="⏰">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <p className="font-medium dark:text-white">Add/Drop Period Ends</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">September 15, 2023</p>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-sm rounded-full">2 days left</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <p className="font-medium dark:text-white">Midterm Exams</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">October 10-15, 2023</p>
                    </div>
                    <span className="px-3 py-1 bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 text-sm rounded-full">27 days left</span>
                  </div>
                </div>
              </DashboardCard>
            </div>

            {/* Class Schedule */}
            <DashboardCard title="Class Schedule" icon="📅">
              <StudentTimetable />
            </DashboardCard>
          </div>
        );
      case 'multidisciplinary':
        return (
          <div className="space-y-6">
            {/* Multidisciplinary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatsCard 
                title="Available Courses" 
                value={multidisciplinaryCourses.length} 
                icon="📚" 
                color="blue" 
              />
              <StatsCard 
                title="Avg. Credits" 
                value={(multidisciplinaryCourses.reduce((sum, course) => sum + course.credits, 0) / multidisciplinaryCourses.length).toFixed(1)} 
                icon="⭐" 
                color="purple" 
              />
              <StatsCard 
                title="Departments" 
                value={new Set(multidisciplinaryCourses.map(course => course.department.split(' & ').flat()).flat()).size} 
                icon="🏢" 
                color="green" 
              />
            </div>

            {/* Course Type Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DashboardCard title="Course Type Distribution" icon="📊">
                <DashboardChart 
                  type="pie" 
                  data={courseTypeData} 
                  height={250} 
                />
              </DashboardCard>
              
              <DashboardCard title="Benefits of Multidisciplinary Courses" icon="✨">
                <div className="space-y-3 p-2">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 text-blue-500">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="ml-2 text-sm dark:text-gray-300">Broader perspective across multiple disciplines</p>
                  </div>
                  <div className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 text-blue-500">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="ml-2 text-sm dark:text-gray-300">Enhanced critical thinking and problem-solving skills</p>
                  </div>
                  <div className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 text-blue-500">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="ml-2 text-sm dark:text-gray-300">Improved career prospects with diverse skill set</p>
                  </div>
                  <div className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 text-blue-500">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="ml-2 text-sm dark:text-gray-300">Networking opportunities with students from other departments</p>
                  </div>
                </div>
              </DashboardCard>
            </div>

            {/* Available Multidisciplinary Courses */}
            <DashboardCard title="Available Multidisciplinary Courses" icon="🔄">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Course</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Credits</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Availability</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                    {multidisciplinaryCourses.map((course, index) => (
                      <tr key={course.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">{course.title}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{course.id}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{course.department}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{course.credits}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${course.type === 'Interdisciplinary' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : course.type === 'Skill-based' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'}`}>
                            {course.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {course.availableSeats}/{course.totalSeats} seats
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300">View Details</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DashboardCard>
          </div>
        );
      case 'schedule':
        return (
          <DashboardCard title="Weekly Schedule" icon="📅" fullWidth>
            <StudentTimetable />
          </DashboardCard>
        );
      case 'electives':
        return (
          <DashboardCard title="Elective Selection" icon="📚" fullWidth>
            <StudentElectiveSelection />
          </DashboardCard>
        );
      default:
        return <div>Select a tab</div>;
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 p-6">
        {/* Header with welcome message and user info */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Welcome back, {studentData.name}!</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Here's what's happening with your academics</p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center space-x-2">
            <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
              {studentData.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{studentData.department}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{studentData.semester}</p>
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

export default StudentDashboard;
