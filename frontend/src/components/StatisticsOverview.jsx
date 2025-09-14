import React from 'react';

const StatisticsOverview = ({ statistics, loading }) => {
  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading statistics...</p>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="p-8 text-center text-gray-600">
        <p>Unable to load statistics</p>
      </div>
    );
  }

  const { courses, faculty, rooms, timetable } = statistics;

  const StatCard = ({ title, value, icon, color = 'blue', subtitle }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <span className="text-2xl">{icon}</span>
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">System Overview</h2>
      
      {/* Main Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Courses"
          value={courses?.overall?.totalCourses || 0}
          icon="📚"
          color="blue"
          subtitle={`${courses?.overall?.electiveCourses || 0} electives`}
        />
        <StatCard
          title="Faculty Members"
          value={faculty?.overall?.totalFaculty || 0}
          icon="👨‍🏫"
          color="green"
          subtitle={`${faculty?.overall?.multidisciplinaryCount || 0} multidisciplinary`}
        />
        <StatCard
          title="Available Rooms"
          value={rooms?.overall?.totalRooms || 0}
          icon="🏢"
          color="purple"
          subtitle={`${rooms?.overall?.totalCapacity || 0} total capacity`}
        />
        <StatCard
          title="Scheduled Classes"
          value={timetable?.totalClasses || 0}
          icon="📅"
          color="orange"
          subtitle={`${timetable?.uniqueCourseCount || 0} courses`}
        />
      </div>

      {/* Detailed Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Courses by Department */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Courses by Department</h3>
          <div className="space-y-3">
            {courses?.byDepartment?.slice(0, 5).map((dept, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">{dept._id}</span>
                <div className="flex items-center">
                  <div className="w-24 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${(dept.count / Math.max(...courses.byDepartment.map(d => d.count))) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-8 text-right">{dept.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Faculty by Department */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Faculty by Department</h3>
          <div className="space-y-3">
            {faculty?.byDepartment?.slice(0, 5).map((dept, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">{dept._id}</span>
                <div className="flex items-center">
                  <div className="w-24 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${(dept.count / Math.max(...faculty.byDepartment.map(d => d.count))) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-8 text-right">{dept.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Room Types */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Room Types</h3>
          <div className="space-y-3">
            {rooms?.byType?.map((type, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 capitalize">{type._id}</span>
                <div className="flex items-center">
                  <div className="w-24 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className="bg-purple-500 h-2 rounded-full" 
                      style={{ width: `${(type.count / Math.max(...rooms.byType.map(t => t.count))) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-8 text-right">{type.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* NEP 2020 Features */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">NEP 2020 Features</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Skill-based Courses</span>
              <span className="text-sm text-gray-600">{courses?.overall?.skillBasedCourses || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Multidisciplinary Courses</span>
              <span className="text-sm text-gray-600">{courses?.overall?.multidisciplinaryCourses || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Multidisciplinary Faculty</span>
              <span className="text-sm text-gray-600">{faculty?.overall?.multidisciplinaryCount || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Accessible Rooms</span>
              <span className="text-sm text-gray-600">{rooms?.overall?.accessibleRooms || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsOverview;
