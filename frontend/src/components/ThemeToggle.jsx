import React from 'react';

const ThemeToggle = ({ dark, onToggle }) => {
  return (
    <button
      onClick={onToggle}
      className="p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 bg-gray-200 dark:bg-gray-800"
      aria-label="Toggle theme"
    >
      {dark ? '🌙' : '☀️'}
    </button>
  );
};

export default ThemeToggle;
