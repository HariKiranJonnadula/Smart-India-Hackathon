import React from 'react';
import ThemeToggle from '../components/ThemeToggle';
import StudentDashboard from './StudentDashboard';

const MainLayout = ({ children }) => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
    <ThemeToggle />
    <main className="max-w-5xl mx-auto p-4">{children}</main>
  </div>
);

export default MainLayout;
