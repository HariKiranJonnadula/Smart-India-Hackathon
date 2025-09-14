import React, { useState, useEffect } from 'react';
import MainLayout from '../components/MainLayout.jsx';
import AdminUserTable from '../components/AdminUserTable.jsx';
import AdminCourseTable from '../components/AdminCourseTable.jsx';
import AdminFacultyTable from '../components/AdminFacultyTable.jsx';
import AdminRoomTable from '../components/AdminRoomTable.jsx';
import TimetableGenerator from '../components/TimetableGenerator.jsx';
import TimetableViewer from '../components/TimetableViewer.jsx';
import StatisticsOverview from '../components/StatisticsOverview.jsx';
import DashboardCard from '../components/dashboard/DashboardCard.jsx';
import StatsCard from '../components/dashboard/StatsCard.jsx';
import DashboardChart from '../components/dashboard/DashboardChart.jsx';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../components/NotificationProvider.jsx';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const [coursesRes, facultyRes, roomsRes, timetableRes, multidisciplinaryRes] = await Promise.all([
        fetch('/api/courses/statistics/overview'),
        fetch('/api/faculty/statistics/overview'),
        fetch('/api/rooms/statistics/overview'),
        fetch('/api/scheduler/statistics'),
        fetch('/api/courses/multidisciplinary/statistics')
      ]);

      const [courses, faculty, rooms, timetable, multidisciplinary] = await Promise.all([
        coursesRes.json(),
        facultyRes.json(),
        roomsRes.json(),
        timetableRes.json(),
        multidisciplinaryRes.json()
      ]);

      setStatistics({
        courses,
        faculty,
        rooms,
        timetable,
        multidisciplinary
      });
      showNotification('Statistics loaded successfully', 'success');
    } catch (error) {
      console.error('Error fetching statistics:', error);
      showNotification('Failed to load statistics', 'error');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'multidisciplinary', label: 'Multidisciplinary', icon: '🔄' },
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'courses', label: 'Courses', icon: '📚' },
    { id: 'faculty', label: 'Faculty', icon: '👨‍🏫' },
    { id: 'rooms', label: 'Rooms', icon: '🏢' },
    { id: 'timetable', label: 'Timetable', icon: '📅' },
    { id: 'generate', label: 'Generate', icon: '🤖' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <StatisticsOverview statistics={statistics} loading={loading} />;
      case 'multidisciplinary':
        return (
          <div className="p-6 space-y-8">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <>
                {/* Multidisciplinary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatsCard 
                    title="Total Courses" 
                    value={statistics?.multidisciplinary?.totalCourses || 0} 
                    icon="🔄" 
                    color="blue" 
                  />
                  <StatsCard 
                    title="Departments" 
                    value={statistics?.multidisciplinary?.departmentsOffering || 0} 
                    icon="🏢" 
                    color="green" 
                  />
                  <StatsCard 
                    title="Avg. Credits" 
                    value={statistics?.multidisciplinary?.averageCredits?.toFixed(1) || 0} 
                    icon="⭐" 
                    color="purple" 
                  />
                  <StatsCard 
                    title="Skill-based" 
                    value={statistics?.multidisciplinary?.skillBasedCount || 0} 
                    icon="🛠️" 
                    color="orange" 
                    subtitle={`${Math.round((statistics?.multidisciplinary?.skillBasedCount / statistics?.multidisciplinary?.totalCourses) * 100) || 0}% of total`}
                  />
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <DashboardCard title="Multidisciplinary Course Types" icon="📊">
                    <DashboardChart 
                      type="pie" 
                      data={multidisciplinaryData} 
                      height={300} 
                    />
                  </DashboardCard>
                  
                  <DashboardCard title="Department Distribution" icon="🏢">
                    <div className="h-[300px] overflow-y-auto">
                      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                          <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Courses Offered</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                          {statistics?.multidisciplinary?.departmentDistribution?.map((dept, index) => (
                            <tr key={index} className={index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800'}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{dept.department}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{dept.count}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </DashboardCard>
                </div>
              </>
            )}
          </div>
        );
      case 'users':
        return <AdminUserTable />;
      case 'courses':
        return <AdminCourseTable />;
      case 'faculty':
        return <AdminFacultyTable />;
      case 'rooms':
        return <AdminRoomTable />;
      case 'timetable':
        return <TimetableViewer />;
      case 'generate':
        return <TimetableGenerator onGenerate={fetchStatistics} />;
      default:
        return <StatisticsOverview statistics={statistics} loading={loading} />;
    }
  };

  // Chart data for course distribution
  const courseDistributionData = {
    labels: statistics?.courses?.distribution?.map(item => item.department) || [],
    datasets: [
      {
        label: 'Number of Courses',
        data: statistics?.courses?.distribution?.map(item => item.count) || [],
        backgroundColor: [
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 99, 132, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)',
        ],
        borderColor: [
          'rgba(54, 162, 235, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Chart data for multidisciplinary courses
  const multidisciplinaryData = {
    labels: ['Skill-based', 'Theory-based', 'Lab-based', 'Project-based'],
    datasets: [
      {
        label: 'Course Types',
        data: [
          statistics?.multidisciplinary?.skillBasedCount || 0,
          statistics?.multidisciplinary?.totalCourses - (statistics?.multidisciplinary?.skillBasedCount || 0) - (statistics?.multidisciplinary?.labBasedCount || 0) - (statistics?.multidisciplinary?.projectBasedCount || 0),
          statistics?.multidisciplinary?.labBasedCount || 0,
          statistics?.multidisciplinary?.projectBasedCount || 0,
        ],
        backgroundColor: [
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 99, 132, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
        ],
        borderColor: [
          'rgba(54, 162, 235, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
          <div className="flex items-center">
            <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-sm font-medium px-3 py-1 rounded-full">
              {user?.name || 'Admin'}
            </div>
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 dark:bg-gray-900 dark:border-gray-700">
          {activeTab === 'overview' ? (
            <div className="p-6 space-y-8">
              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : (
                <>
                  {/* Stats Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard 
                      title="Total Courses" 
                      value={statistics?.courses?.overall?.totalCourses || 0} 
                      icon="📚" 
                      color="blue" 
                      subtitle={`${statistics?.courses?.overall?.electiveCourses || 0} electives`}
                    />
                    <StatsCard 
                      title="Faculty Members" 
                      value={statistics?.faculty?.totalFaculty || 0} 
                      icon="👨‍🏫" 
                      color="green" 
                      subtitle={`${statistics?.faculty?.departmentCount || 0} departments`}
                    />
                    <StatsCard 
                      title="Available Rooms" 
                      value={statistics?.rooms?.totalRooms || 0} 
                      icon="🏢" 
                      color="purple" 
                      subtitle={`${statistics?.rooms?.labCount || 0} labs, ${statistics?.rooms?.classroomCount || 0} classrooms`}
                    />
                    <StatsCard 
                      title="Multidisciplinary" 
                      value={statistics?.multidisciplinary?.totalCourses || 0} 
                      icon="🔄" 
                      color="orange" 
                      subtitle={`${statistics?.multidisciplinary?.departmentsOffering || 0} departments offering`}
                      trend="up"
                      trendValue="NEP 2020"
                    />
                  </div>

                  {/* Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <DashboardCard title="Course Distribution by Department" icon="📊">
                      <DashboardChart 
                        type="bar" 
                        data={courseDistributionData} 
                        height={300} 
                      />
                    </DashboardCard>
                    
                    <DashboardCard title="Timetable Status" icon="🗓️">
                      <DashboardChart 
                        type="doughnut" 
                        data={{
                          labels: ['Scheduled', 'Conflicts', 'Pending'],
                          datasets: [{
                            data: [
                              statistics?.timetable?.scheduledSessions || 0,
                              statistics?.timetable?.conflicts || 0,
                              statistics?.timetable?.pendingSessions || 0
                            ],
                            backgroundColor: [
                              'rgba(75, 192, 192, 0.6)',
                              'rgba(255, 99, 132, 0.6)',
                              'rgba(255, 206, 86, 0.6)'
                            ],
                            borderColor: [
                              'rgba(75, 192, 192, 1)',
                              'rgba(255, 99, 132, 1)',
                              'rgba(255, 206, 86, 1)'
                            ],
                            borderWidth: 1
                          }]
                        }} 
                        height={300} 
                      />
                    </DashboardCard>
                  </div>
                </>
              )}
            </div>
          ) : (
            renderTabContent()
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default AdminDashboard;
