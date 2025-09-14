import React, { useEffect, useState } from 'react';
import axios from 'axios';
import LoadingSpinner from './LoadingSpinner.jsx';
import { useNotification } from './NotificationProvider';

// SVG Icons
const CheckCircleIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const XCircleIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const ClockIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const InformationCircleIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const UserCircleIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const CalendarIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const StudentElectiveSelection = () => {
  const [electives, setElectives] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [error, setError] = useState(null);
  const { showNotification } = useNotification();
  const token = localStorage.getItem('token');
  const maxSelections = 3;

  // Fetch available electives and current selections
  useEffect(() => {
    const fetchElectives = async () => {
      setLoading(true);
      setError(null);
      try {
        const [electivesRes, selectedRes] = await Promise.all([
          axios.get('/api/student/electives', { 
            headers: { Authorization: `Bearer ${token}` } 
          }),
          axios.get('/api/student/selected-electives', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        // Process electives
        const availableElectives = Array.isArray(electivesRes.data) 
          ? electivesRes.data 
          : electivesRes.data?.electives || [];
        
        // Process selected electives
        const selectedElectives = Array.isArray(selectedRes.data)
          ? selectedRes.data
          : selectedRes.data?.selectedElectives || [];
        
        setElectives(availableElectives);
        setSelected(selectedElectives.map(e => e._id || e));
        setHasFetched(true);
        
      } catch (error) {
        console.error('Error fetching electives:', error);
        const errorMessage = error.response?.data?.message || 'Failed to load electives. Please try again later.';
        setError(errorMessage);
        showNotification(errorMessage, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchElectives();
  }, [token, showNotification]);

  const handleSelect = (courseId) => {
    if (selected.length >= maxSelections && !selected.includes(courseId)) {
      showNotification(`You can select a maximum of ${maxSelections} electives.`, 'warning');
      return;
    }
    
    setSelected(prev => 
      prev.includes(courseId) 
        ? prev.filter(id => id !== courseId) 
        : [...prev, courseId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selected.length === 0) {
      showNotification('Please select at least one elective.', 'warning');
      return;
    }
    
    setSubmitting(true);
    
    try {
      await axios.post(
        '/api/student/electives/select', 
        { selectedCourseIds: selected }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      showNotification('Electives selected successfully!', 'success');
      // Don't clear selections after successful submission
      // setSelected([]);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Error selecting electives';
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const selectionLimitReached = selected.length >= maxSelections;
  const noElectivesAvailable = electives.length === 0;

  // Loading state
  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex flex-col items-center justify-center py-12">
          <LoadingSpinner className="h-12 w-12" />
          <p className="mt-4 text-gray-600">Loading available electives...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="card p-6">
        <div className="text-center p-4">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
            <XCircleIcon className="h-6 w-6 text-red-600" />
          </div>
          <h3 className="mt-3 text-lg font-medium text-gray-900">Unable to load electives</h3>
          <p className="mt-2 text-sm text-gray-500">{error}</p>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="md:flex md:items-center md:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Elective Course Selection</h2>
            <p className="mt-1 text-sm text-gray-500">
              Select your preferred elective courses for the upcoming semester
            </p>
          </div>
          
          <div className="mt-4 md:mt-0 bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
            <div className="flex">
              <div className="flex-shrink-0">
                <InformationCircleIcon className="h-5 w-5 text-blue-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-700">
                  You can select up to <span className="font-medium">{maxSelections}</span> electives.
                  {' '}Selected: <span className="font-medium">{selected.length}</span> of {maxSelections}
                </p>
              </div>
            </div>
          </div>
        </div>

        {selectionLimitReached && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-400 p-4 rounded">
            <div className="flex">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-5 w-5 text-green-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">
                  You've reached the maximum number of selections. Review your choices below.
                </p>
              </div>
            </div>
          </div>
        )}

        {noElectivesAvailable ? (
          <div className="text-center py-12">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100">
              <ClockIcon className="h-6 w-6 text-gray-400" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No electives available</h3>
            <p className="mt-1 text-sm text-gray-500">
              There are no electives available for selection at this time. Please check back later.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              {electives.map((course) => {
                const isSelected = selected.includes(course._id || course.id);
                return (
                  <div
                    key={course._id || course.id}
                    onClick={() => handleSelect(course._id || course.id)}
                    className={`relative flex items-start p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50/50'
                    }`}
                  >
                    <div className="flex items-center h-5 mt-0.5">
                      <input
                        id={`course-${course._id || course.id}`}
                        name={`course-${course._id || course.id}`}
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                    </div>
                    <div className="ml-3 min-w-0 flex-1">
                      <div className="flex justify-between">
                        <label
                          htmlFor={`course-${course._id || course.id}`}
                          className="block text-sm font-medium text-gray-900 cursor-pointer"
                        >
                          {course.title}
                        </label>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {course.credits} {course.credits === 1 ? 'credit' : 'credits'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {course.code} • {course.department || 'Elective'}
                      </p>
                      {course.description && (
                        <p className="mt-2 text-sm text-gray-600">
                          {course.description.length > 150
                            ? `${course.description.substring(0, 150)}...`
                            : course.description}
                        </p>
                      )}
                      <div className="mt-2 flex items-center text-sm text-gray-500">
                        {course.instructor && (
                          <span className="flex items-center">
                            <UserCircleIcon className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                            {course.instructor}
                          </span>
                        )}
                        {course.schedule && (
                          <span className="ml-4 flex items-center">
                            <CalendarIcon className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                            {course.schedule}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 pt-5 border-t border-gray-200">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  disabled={selected.length === 0 || submitting}
                  className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed mr-3"
                >
                  Clear Selection
                </button>
                <button
                  type="submit"
                  disabled={selected.length === 0 || submitting}
                  className={`inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white ${
                    selected.length === 0 || submitting
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                  }`}
                >
                  {submitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    `Submit ${selected.length} Selection${selected.length !== 1 ? 's' : ''}`
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {selected.length > 0 && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Your Selections ({selected.length})</h3>
          <ul className="border border-gray-200 rounded-md divide-y divide-gray-200">
            {selected.map((courseId) => {
              const course = electives.find(c => (c._id || c.id) === courseId);
              if (!course) return null;
              
              return (
                <li key={courseId} className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                  <div className="w-0 flex-1 flex items-center">
                    <CheckCircleIcon className="flex-shrink-0 h-5 w-5 text-green-500" aria-hidden="true" />
                    <span className="ml-2 flex-1 w-0 truncate">
                      {course.code} - {course.title}
                    </span>
                  </div>
                  <div className="ml-4 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSelect(courseId)}
                      className="font-medium text-blue-600 hover:text-blue-500"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default StudentElectiveSelection;
