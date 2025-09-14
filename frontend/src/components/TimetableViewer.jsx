import React, { useState, useEffect } from 'react';

const TimetableViewer = () => {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    academicYear: new Date().getFullYear().toString(),
    semester: 1,
    day: '',
    faculty: '',
    room: ''
  });
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'calendar'

  useEffect(() => {
    fetchTimetable();
  }, [filters]);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (filters.academicYear) queryParams.append('academicYear', filters.academicYear);
      if (filters.semester) queryParams.append('semester', filters.semester);
      if (filters.day) queryParams.append('day', filters.day);
      if (filters.faculty) queryParams.append('faculty', filters.faculty);
      if (filters.room) queryParams.append('room', filters.room);

      const response = await fetch(`/api/timetables?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch timetable');
      }

      const data = await response.json();
      setTimetable(data);
    } catch (error) {
      console.error('Error fetching timetable:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const groupByDay = (entries) => {
    const grouped = {};
    entries.forEach(entry => {
      if (!grouped[entry.day]) {
        grouped[entry.day] = [];
      }
      grouped[entry.day].push(entry);
    });
    return grouped;
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = [
    '08:00-09:00', '09:00-10:00', '10:00-11:00', '11:00-12:00',
    '12:00-13:00', '13:00-14:00', '14:00-15:00', '15:00-16:00',
    '16:00-17:00', '17:00-18:00'
  ];

  const getEntryForSlot = (day, timeSlot) => {
    return timetable.find(entry => 
      entry.day === day && entry.timeSlot === timeSlot
    );
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading timetable...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Timetable Viewer</h2>
        <div className="flex space-x-2">
          <button
            onClick={() => setViewMode('table')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              viewMode === 'table'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Table View
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              viewMode === 'calendar'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Calendar View
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
            <input
              type="text"
              name="academicYear"
              value={filters.academicYear}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
            <select
              name="semester"
              value={filters.semester}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Day</label>
            <select
              name="day"
              value={filters.day}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Days</option>
              {days.map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Faculty</label>
            <input
              type="text"
              name="faculty"
              value={filters.faculty}
              onChange={handleFilterChange}
              placeholder="Search faculty..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Room</label>
            <input
              type="text"
              name="room"
              value={filters.room}
              onChange={handleFilterChange}
              placeholder="Search room..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Timetable Display */}
      {viewMode === 'table' ? (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                {days.map(day => (
                  <th key={day} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {timeSlots.map(timeSlot => (
                <tr key={timeSlot}>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {timeSlot}
                  </td>
                  {days.map(day => {
                    const entry = getEntryForSlot(day, timeSlot);
                    return (
                      <td key={day} className="px-4 py-4 whitespace-nowrap">
                        {entry ? (
                          <div className="bg-blue-50 border border-blue-200 rounded-md p-2">
                            <div className="text-xs font-medium text-blue-900">
                              {entry.course?.title || 'Course'}
                            </div>
                            <div className="text-xs text-blue-700">
                              {entry.faculty?.name || 'Faculty'}
                            </div>
                            <div className="text-xs text-blue-600">
                              {entry.room?.roomNumber || 'Room'}
                            </div>
                          </div>
                        ) : (
                          <div className="text-gray-400 text-xs">-</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {timetable.map((entry, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-sm font-medium text-gray-900">
                  {entry.course?.title || 'Course'}
                </h3>
                <span className="text-xs text-gray-500">{entry.timeSlot}</span>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-600">
                  <span className="font-medium">Faculty:</span> {entry.faculty?.name || 'N/A'}
                </p>
                <p className="text-xs text-gray-600">
                  <span className="font-medium">Room:</span> {entry.room?.roomNumber || 'N/A'}
                </p>
                <p className="text-xs text-gray-600">
                  <span className="font-medium">Day:</span> {entry.day}
                </p>
                <p className="text-xs text-gray-600">
                  <span className="font-medium">Status:</span> 
                  <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
                    entry.status === 'scheduled' ? 'bg-green-100 text-green-800' :
                    entry.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
                    entry.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {entry.status}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {timetable.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📅</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No timetable found</h3>
          <p className="text-gray-500">Try adjusting your filters or generate a new timetable.</p>
        </div>
      )}
    </div>
  );
};

export default TimetableViewer;
