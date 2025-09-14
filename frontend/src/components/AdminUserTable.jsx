import React, { useEffect, useState } from 'react';
import axios from 'axios';
import LoadingSpinner from './LoadingSpinner.jsx';
import { useNotification } from './NotificationProvider.jsx';

const AdminUserTable = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'student' });
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/users');
      setUsers(Array.isArray(res.data) ? res.data : res.data.users || []);
    } catch (err) {
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    setLoading(true);
    try {
      await axios.delete(`/api/users/${userId}`);
      setUsers(users.filter(u => u._id !== userId));
      showNotification('User deleted successfully', 'success');
    } catch {
      setError('Failed to delete user');
      showNotification('Failed to delete user', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setEditingUser(null);
    setNewUser({ name: '', email: '', role: 'student' });
    setModalOpen(true);
  };

  const handleModalChange = (e) => {
    const { name, value } = e.target;
    if (editingUser) setEditingUser({ ...editingUser, [name]: value });
    else setNewUser({ ...newUser, [name]: value });
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingUser) {
        await axios.put(`/api/users/${editingUser._id}`, editingUser);
        setUsers(users.map(u => (u._id === editingUser._id ? editingUser : u)));
        showNotification('User updated successfully', 'success');
      } else {
        const res = await axios.post('/api/users', newUser);
        setUsers([...users, res.data]);
        showNotification('User added successfully', 'success');
      }
      setModalOpen(false);
    } catch {
      setError('Failed to save user');
      showNotification('Failed to save user', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  return (
    <div className="card" style={{ overflowX: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Users</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={handleAdd}>Add User</button>
      </div>
      {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>
                <button className="bg-yellow-500 text-white px-2 py-1 rounded mr-2" onClick={() => handleEdit(u)}>Edit</button>
                <button className="bg-red-600 text-white px-2 py-1 rounded" onClick={() => handleDelete(u._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {modalOpen && (
        <div className="modal">
          <div className="modal-content">
            <form onSubmit={handleModalSubmit}>
              <h3 style={{ marginBottom: 16 }}>{editingUser ? 'Edit User' : 'Add User'}</h3>
              <label>Name</label>
              <input name="name" value={editingUser ? editingUser.name : newUser.name} onChange={handleModalChange} required />
              <label>Email</label>
              <input name="email" value={editingUser ? editingUser.email : newUser.email} onChange={handleModalChange} required type="email" />
              <label>Role</label>
              <select name="role" value={editingUser ? editingUser.role : newUser.role} onChange={handleModalChange} required>
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="admin">Admin</option>
              </select>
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

export default AdminUserTable;
