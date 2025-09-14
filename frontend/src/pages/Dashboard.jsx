import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect to role-specific dashboard if user is logged in
  React.useEffect(() => {
    if (user) {
      switch(user.role) {
        case 'admin':
          navigate('/admin');
          break;
        case 'faculty':
          navigate('/faculty');
          break;
        case 'student':
          navigate('/student');
          break;
        default:
          navigate('/login');
      }
    }
  }, [user, navigate]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center
      ">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-300">Loading your dashboard...</p>
      </div>
    </div>
  );
};

export default Dashboard;
