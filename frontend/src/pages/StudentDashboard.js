import React from 'react';
import StudentElectiveSelection from '../components/StudentElectiveSelection';
import StudentTimetable from '../components/StudentTimetable';

const StudentDashboard = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Student Dashboard</h1>
      <StudentElectiveSelection />
      <StudentTimetable />
    </div>
  );
};

export default StudentDashboard;
