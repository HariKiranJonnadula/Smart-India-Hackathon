import React from 'react';

const DashboardCard = ({ title, children, icon, className = '', fullWidth = false }) => {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden ${fullWidth ? 'col-span-full' : ''} ${className}`}>
      <div className="p-6">
        {(title || icon) && (
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
              {icon && <span className="mr-2">{icon}</span>}
              {title}
            </h3>
          </div>
        )}
        <div>{children}</div>
      </div>
    </div>
  );
};

export default DashboardCard;