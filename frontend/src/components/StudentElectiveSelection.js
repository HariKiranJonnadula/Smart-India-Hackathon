import React, { useEffect, useState } from 'react';
import axios from 'axios';
import LoadingSpinner from './LoadingSpinner';

const StudentElectiveSelection = () => {
  const [electives, setElectives] = useState([]);
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('token');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    axios.get('/api/student/electives', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setElectives(res.data))
      .catch(() => setElectives([]))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSelect = (courseId) => {
    setSelected(prev => prev.includes(courseId) ? prev.filter(id => id !== courseId) : [...prev, courseId]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/student/electives/select', { selectedCourseIds: selected }, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Electives selected successfully!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error selecting electives');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold mb-2">Select Electives</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {electives.map(course => (
            <label key={course._id} className="flex items-center border p-2 rounded cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(course._id)}
                onChange={() => handleSelect(course._id)}
                className="mr-2"
              />
              {course.title} ({course.credits} credits)
            </label>
          ))}
        </div>
        <button className="bg-green-600 text-white px-4 py-2 rounded" type="submit">Submit</button>
      </form>
      {message && <div className="mt-2 text-blue-600">{message}</div>}
    </div>
  );
};

export default StudentElectiveSelection;
