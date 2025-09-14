import React from 'react';
import ThemeToggle from '../components/ThemeToggle';

const AdminDashboard = () => {
  return (
    <div className="p-4">
      <ThemeToggle />
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
      <div className="bg-yellow-100 p-4 rounded">Admin features coming soon!</div>
    </div>
  );
};

export default AdminDashboard;
