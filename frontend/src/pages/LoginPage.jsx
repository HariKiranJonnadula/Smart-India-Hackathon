// Hari Kiran Jonnadula - 23BCE9689

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [role, setRole] = useState('student');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    // Dummy login data
    localStorage.setItem('token', 'dummy-token');
    localStorage.setItem('user', JSON.stringify({ role }));
    navigate(`/${role}`);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        className="bg-white p-8 rounded-2xl shadow-lg w-96"
        onSubmit={handleLogin}
      >
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <img
            src="/logo.png" // replace with actual logo path
            alt="Logo"
            className="w-20 h-20 object-contain rounded-full shadow"
          />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Login
        </h1>

        {/* Role Selection */}
        <label className="block mb-2 font-medium text-gray-700">Role</label>
        <select
          className="mb-6 p-3 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="student">Student</option>
          <option value="admin">Admin</option>
          <option value="faculty">Faculty</option>
        </select>

        {/* Button */}
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
        >
          Login
        </button>
      </form>
    </div>
  );
};

export default LoginPage;
