import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import LoadingSpinner from './LoadingSpinner.jsx';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useNotification } from './NotificationProvider.jsx';
import { format } from 'date-fns';

const StudentTimetable = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('timeGridWeek');
  const { showNotification } = useNotification();
  const token = localStorage.getItem('token');
  
  // Get user ID from localStorage
  const getUserId = useCallback(() => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      return user?.id || '';
    } catch (error) {
      console.error('Error parsing user data:', error);
      return '';
    }
  }, []);

  // Format time to 12-hour format with AM/PM
  const formatTime = (time24) => {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Fetch timetable data
  const fetchTimetable = useCallback(async () => {
    const userId = getUserId();
    if (!userId) {
      setError('User not found. Please log in again.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`/api/timetables/owner/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      let timetableArr = [];
      if (Array.isArray(response.data)) {
        timetableArr = response.data;
      } else if (response.data && Array.isArray(response.data.timetables)) {
        timetableArr = response.data.timetables;
      }

      const calendarEvents = timetableArr.map(t => ({
        id: t._id,
        title: t.courseId?.title || 'Course',
        start: t.day + 'T' + t.timeSlot.split('-')[0],
        end: t.day + 'T' + t.timeSlot.split('-')[1],
        backgroundColor: t.courseId?.elective ? '#3b82f6' : '#10b981',
        borderColor: t.courseId?.elective ? '#2563eb' : '#059669',
        extendedProps: {
          courseCode: t.courseId?.code || '',
          instructor: t.courseId?.instructor || 'TBA',
          room: t.room || 'TBA',
          type: t.courseId?.elective ? 'Elective' : 'Core'
        },
        classNames: ['cursor-pointer hover:opacity-90 transition-opacity']
      }));

      setEvents(calendarEvents);
    } catch (error) {
      console.error('Error fetching timetable:', error);
      const errorMessage = error.response?.data?.message || 'Failed to fetch timetable. Please try again later.';
      setError(errorMessage);
      showNotification(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  }, [getUserId, showNotification, token]);

  // Handle export functionality
  const handleExport = (type) => {
    // In a real app, this would generate and download the file
    const message = `Your timetable has been exported as ${type}.`;
    showNotification(message, 'success');
    
    // For demo purposes, we'll just log the events
    console.log(`Exporting ${events.length} events as ${type}`, events);
  };

  // Handle event click
  const handleEventClick = (clickInfo) => {
    const { event } = clickInfo;
    const { extendedProps, title } = event;
    
    // Format time for display
    const startTime = formatTime(event.start.toTimeString().substring(0, 5));
    const endTime = formatTime(event.end.toTimeString().substring(0, 5));
    
    // Create a more detailed event info string
    const eventDetails = [
      `Course: ${title}`,
      `Code: ${extendedProps.courseCode || 'N/A'}`,
      `Type: ${extendedProps.type}`,
      `Time: ${startTime} - ${endTime}`,
      `Instructor: ${extendedProps.instructor}`,
      `Room: ${extendedProps.room}`,
      `Date: ${format(event.start, 'EEEE, MMMM d, yyyy')}`
    ].join('\n');

    // Show notification with event details
    showNotification(
      <div className="space-y-1">
        {eventDetails.split('\n').map((line, i) => (
          <p key={i} className="text-sm">{line}</p>
        ))}
      </div>,
      'info',
      5000 // Show for 5 seconds
    );
  };

  // Handle view change
  const handleViewChange = (viewName) => {
    setView(viewName);
  };

  // Initial data fetch
  useEffect(() => {
    fetchTimetable();
  }, [fetchTimetable]);

  // Show loading spinner
  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
          <span className="ml-3 text-gray-600">Loading your timetable...</span>
        </div>
      </div>
    );
  }

  // Show error message
  if (error) {
    return (
      <div className="card">
        <div className="text-center p-6">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to load timetable</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchTimetable}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">My Class Schedule</h2>
          <p className="text-sm text-gray-500">View and manage your class timetable</p>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="inline-flex rounded-md shadow-sm" role="group">
            <button
              onClick={() => handleViewChange('timeGridDay')}
              className={`px-3 py-1.5 text-sm font-medium rounded-l-md ${
                view === 'timeGridDay' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => handleViewChange('timeGridWeek')}
              className={`px-3 py-1.5 text-sm font-medium ${
                view === 'timeGridWeek' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50 border-t border-b border-gray-300'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => handleViewChange('dayGridMonth')}
              className={`px-3 py-1.5 text-sm font-medium rounded-r-md ${
                view === 'dayGridMonth' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              Month
            </button>
          </div>
          
          <div className="relative">
            <button
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              onClick={(e) => {
                e.preventDefault();
                // This would normally open a dropdown with export options
                handleExport('PDF');
              }}
            >
              <svg className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-lg overflow-hidden border border-gray-200">
        {events.length === 0 ? (
          <div className="text-center p-8 bg-gray-50">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No classes scheduled</h3>
            <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
              You don't have any classes scheduled yet. Check back later or contact your advisor.
            </p>
          </div>
        ) : (
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={view}
            headerToolbar={false}
            events={events}
            height="auto"
            nowIndicator={true}
            eventTimeFormat={{
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            }}
            slotLabelFormat={{
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            }}
            eventClick={handleEventClick}
            eventClassNames={['cursor-pointer']}
            dayHeaderClassNames={['bg-gray-50 text-gray-900 font-medium']}
            dayCellClassNames={['hover:bg-gray-50']}
            eventDisplay="block"
            weekends={true}
            editable={false}
            selectable={false}
            selectMirror={true}
            dayMaxEvents={3}
            allDaySlot={false}
            slotMinTime="07:00:00"
            slotMaxTime="22:00:00"
            slotDuration="00:15:00"
            slotLabelInterval={{ hours: 1 }}
            expandRows={true}
            stickyHeaderDates={true}
          />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-sm text-gray-600">
        <div className="flex items-center">
          <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-1.5"></span>
          <span>Core Courses</span>
        </div>
        <div className="flex items-center">
          <span className="inline-block w-3 h-3 rounded-full bg-blue-500 mr-1.5"></span>
          <span>Elective Courses</span>
        </div>
        <div className="flex items-center">
          <span className="inline-block w-3 h-3 rounded-full bg-red-100 border border-red-400 mr-1.5"></span>
          <span>Current Time</span>
        </div>
      </div>
    </div>
  );
};

export default StudentTimetable;
