import React, { useState } from 'react';

const TimetableGenerator = ({ onGenerate }) => {
  const [formData, setFormData] = useState({
    algorithm: 'genetic',
    academicYear: new Date().getFullYear().toString(),
    semester: 1
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/scheduler/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to generate timetable');
      }

      setResult(data);
      if (onGenerate) {
        onGenerate();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'semester' ? parseInt(value) : value
    }));
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Generate Timetable</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Algorithm Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Algorithm
            </label>
            <select
              name="algorithm"
              value={formData.algorithm}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="genetic">Genetic Algorithm</option>
              <option value="constraint">Constraint Satisfaction</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {formData.algorithm === 'genetic' 
                ? 'Uses evolutionary approach for optimization'
                : 'Uses constraint programming for exact solutions'
              }
            </p>
          </div>

          {/* Academic Year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Academic Year
            </label>
            <input
              type="text"
              name="academicYear"
              value={formData.academicYear}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="2024"
            />
          </div>

          {/* Semester */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Semester
            </label>
            <select
              name="semester"
              value={formData.semester}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={1}>Semester 1</option>
              <option value={2}>Semester 2</option>
              <option value={3}>Semester 3</option>
              <option value={4}>Semester 4</option>
              <option value={5}>Semester 5</option>
              <option value={6}>Semester 6</option>
              <option value={7}>Semester 7</option>
              <option value={8}>Semester 8</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                Generating...
              </div>
            ) : (
              'Generate Timetable'
            )}
          </button>
        </div>
      </form>

      {/* Error Display */}
      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-red-400">⚠️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="mt-6 space-y-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-green-400">✅</span>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">Success</h3>
                <p className="text-sm text-green-700 mt-1">{result.message}</p>
              </div>
            </div>
          </div>

          {/* Statistics */}
          {result.statistics && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Generation Statistics</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{result.statistics.totalEntries}</p>
                  <p className="text-sm text-gray-600">Total Entries</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{result.statistics.studentEntries}</p>
                  <p className="text-sm text-gray-600">Student Entries</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">{result.statistics.facultyEntries}</p>
                  <p className="text-sm text-gray-600">Faculty Entries</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600">{result.statistics.coursesScheduled}</p>
                  <p className="text-sm text-gray-600">Courses Scheduled</p>
                </div>
              </div>

              {/* AI Statistics */}
              {result.statistics.aiStatistics && (
                <div className="mt-6">
                  <h4 className="text-md font-semibold mb-3 text-gray-800">AI Optimization Results</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Faculty Utilization</h5>
                      <div className="space-y-2">
                        {Object.entries(result.statistics.aiStatistics.faculty_utilization || {}).slice(0, 3).map(([name, stats]) => (
                          <div key={name} className="flex justify-between items-center">
                            <span className="text-xs text-gray-600">{name}</span>
                            <span className="text-xs text-gray-600">{stats.utilization_percent?.toFixed(1)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Room Utilization</h5>
                      <div className="space-y-2">
                        {Object.entries(result.statistics.aiStatistics.room_utilization || {}).slice(0, 3).map(([name, stats]) => (
                          <div key={name} className="flex justify-between items-center">
                            <span className="text-xs text-gray-600">{name}</span>
                            <span className="text-xs text-gray-600">{stats.utilization_percent?.toFixed(1)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Warning for fallback */}
          {result.warning && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <span className="text-yellow-400">⚠️</span>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">Notice</h3>
                  <p className="text-sm text-yellow-700 mt-1">{result.warning}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TimetableGenerator;
