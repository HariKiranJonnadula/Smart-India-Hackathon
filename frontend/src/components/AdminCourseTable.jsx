import React, { useEffect, useState } from 'react';
import axios from 'axios';
import LoadingSpinner from './LoadingSpinner.jsx';
import { useNotification } from './NotificationProvider.jsx';

const AdminCourseTable = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingCourse, setEditingCourse] = useState(null);
  const [newCourse, setNewCourse] = useState({ title: '', credits: 3, elective: false });
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/courses');
      setCourses(Array.isArray(res.data) ? res.data : res.data.courses || []);
    } catch (err) {
      setError('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    setLoading(true);
    try {
      await axios.delete(`/api/courses/${courseId}`);
      setCourses(courses.filter(c => c._id !== courseId));
      showNotification('Course deleted successfully', 'success');
    } catch {
      setError('Failed to delete course');
      showNotification('Failed to delete course', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setEditingCourse(null);
    setNewCourse({ title: '', credits: 3, elective: false });
    setModalOpen(true);
  };

  const handleModalChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (editingCourse) setEditingCourse({ ...editingCourse, [name]: type === 'checkbox' ? checked : value });
    else setNewCourse({ ...newCourse, [name]: type === 'checkbox' ? checked : value });
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingCourse) {
        await axios.put(`/api/courses/${editingCourse._id}`, editingCourse);
        setCourses(courses.map(c => (c._id === editingCourse._id ? editingCourse : c)));
        showNotification('Course updated successfully', 'success');
      } else {
        const res = await axios.post('/api/courses', newCourse);
        setCourses([...courses, res.data]);
        showNotification('Course added successfully', 'success');
      }
      setModalOpen(false);
    } catch {
      setError('Failed to save course');
      showNotification('Failed to save course', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  return (
    <div className="card" style={{ overflowX: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Courses</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={handleAdd}>Add Course</button>
      </div>
      {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Credits</th>
            <th>Elective</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map(c => (
            <tr key={c._id}>
              <td>{c.title}</td>
              <td>{c.credits}</td>
              <td>{c.elective ? 'Yes' : 'No'}</td>
              <td>
                <button className="bg-yellow-500 text-white px-2 py-1 rounded mr-2" onClick={() => handleEdit(c)}>Edit</button>
                <button className="bg-red-600 text-white px-2 py-1 rounded" onClick={() => handleDelete(c._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {modalOpen && (
        <div className="modal">
          <div className="modal-content">
            <form onSubmit={handleModalSubmit}>
              <h3 style={{ marginBottom: 16 }}>{editingCourse ? 'Edit Course' : 'Add Course'}</h3>
              <label>Title</label>
              <input name="title" value={editingCourse ? editingCourse.title : newCourse.title} onChange={handleModalChange} required />
              <label>Credits</label>
              <input name="credits" type="number" min="1" max="10" value={editingCourse ? editingCourse.credits : newCourse.credits} onChange={handleModalChange} required />
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input name="elective" type="checkbox" checked={editingCourse ? editingCourse.elective : newCourse.elective} onChange={handleModalChange} />
                Elective
              </label>
              <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Save</button>
                <button type="button" className="bg-gray-400 text-white px-4 py-2 rounded" onClick={() => setModalOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCourseTable;
