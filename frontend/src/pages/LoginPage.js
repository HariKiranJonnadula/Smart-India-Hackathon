// Hari Kiran Jonnadula - 23BCE9689

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AtSymbolIcon, LockClosedIcon } from '@heroicons/react/24/outline'; // 👈 Icons

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      if (res.data.user.role === 'student') navigate('/student');
      else if (res.data.user.role === 'admin') navigate('/admin');
      else if (res.data.user.role === 'faculty') navigate('/faculty');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        className="bg-white p-8 rounded-2xl shadow-lg w-96"
        onSubmit={handleLogin}
      >
        {/* Logo Section */}
        <div className="flex justify-center mb-6">
          <img
            src="/logo.png" // replace with your actual image path
            alt="App Logo"
            className="w-20 h-20 object-contain rounded-full shadow-md"
          />
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Login
        </h2>

        {/* Error Message */}
        {error && <div className="mb-4 text-red-500 text-center">{error}</div>}

        {/* Email Input */}
        <div className="flex items-center border rounded-lg p-3 mb-4">
          <AtSymbolIcon className="w-5 h-5 text-gray-500 mr-2" /> {/* 👈 fixed size */}
          <input
            className="flex-1 outline-none"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* Password Input */}
        <div className="flex items-center border rounded-lg p-3 mb-6">
          <LockClosedIcon className="w-5 h-5 text-gray-500 mr-2" /> {/* 👈 fixed size */}
          <input
            className="flex-1 outline-none"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {/* Login Button */}
        <button
          className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          type="submit"
        >
          Login
        </button>
      </form>
    </div>
  );
};

export default LoginPage;
