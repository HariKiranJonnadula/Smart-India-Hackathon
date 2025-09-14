import React, { useEffect, useState } from 'react';
import axios from 'axios';
import LoadingSpinner from './LoadingSpinner';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import ExportDropdown from './ExportDropdown';

const StudentTimetable = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    setLoading(true);
    axios.get('/api/timetables/owner/' + JSON.parse(localStorage.getItem('user')).id, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        const calendarEvents = res.data.map(t => ({
          title: t.courseId?.title || 'Course',
          start: t.day + 'T' + t.timeSlot.split('-')[0],
          end: t.day + 'T' + t.timeSlot.split('-')[1],
          backgroundColor: t.courseId?.elective ? '#38bdf8' : '#22c55e'
        }));
        setEvents(calendarEvents);
      })
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <LoadingSpinner />;

  const handleExport = (type) => {
    // Placeholder: Implement export logic for PDF, Excel, iCal
    alert(`Export as ${type} coming soon!`);
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-semibold">Your Timetable</h2>
        <ExportDropdown onExport={handleExport} />
      </div>
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin]}
        initialView="timeGridWeek"
        events={events}
        height={500}
      />
    </div>
  );
};

export default StudentTimetable;
