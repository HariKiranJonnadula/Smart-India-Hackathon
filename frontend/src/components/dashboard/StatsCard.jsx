import React from 'react';

const StatsCard = ({ title, value, icon, color = 'blue', subtitle, trend, trendValue }) => {
  const getColorClasses = () => {
    const colors = {
      blue: {
        bg: 'bg-blue-100 dark:bg-blue-900/30',
        text: 'text-blue-600 dark:text-blue-400',
        trend: {
          up: 'text-green-600 dark:text-green-400',
          down: 'text-red-600 dark:text-red-400'
        }
      },
      green: {
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-600 dark:text-green-400',
        trend: {
          up: 'text-green-600 dark:text-green-400',
          down: 'text-red-600 dark:text-red-400'
        }
      },
      red: {
        bg: 'bg-red-100 dark:bg-red-900/30',
        text: 'text-red-600 dark:text-red-400',
        trend: {
          up: 'text-green-600 dark:text-green-400',
          down: 'text-red-600 dark:text-red-400'
        }
      },
      purple: {
        bg: 'bg-purple-100 dark:bg-purple-900/30',
        text: 'text-purple-600 dark:text-purple-400',
        trend: {
          up: 'text-green-600 dark:text-green-400',
          down: 'text-red-600 dark:text-red-400'
        }
      },
      orange: {
        bg: 'bg-orange-100 dark:bg-orange-900/30',
        text: 'text-orange-600 dark:text-orange-400',
        trend: {
          up: 'text-green-600 dark:text-green-400',
          down: 'text-red-600 dark:text-red-400'
        }
      }
    };
    
    return colors[color] || colors.blue;
  };

  const colorClasses = getColorClasses();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 transition-all duration-200 hover:shadow-lg">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${colorClasses.bg}`}>
          <span className={`text-2xl ${colorClasses.text}`}>{icon}</span>
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <div className="flex items-baseline">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
            {trend && trendValue && (
              <span className={`ml-2 text-xs font-medium flex items-center ${trend === 'up' ? colorClasses.trend.up : colorClasses.trend.down}`}>
                {trend === 'up' ? (
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path>
                  </svg>
                ) : (
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                )}
                {trendValue}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;