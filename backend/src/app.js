require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const courseRoutes = require('./routes/courses');
const facultyRoutes = require('./routes/faculty');
const roomRoutes = require('./routes/rooms');
const timetableRoutes = require('./routes/timetables');
const studentRoutes = require('./routes/student');
const adminRoutes = require('./routes/admin');
const facultyModuleRoutes = require('./routes/faculty_module');
const schedulerRoutes = require('./routes/scheduler');

const app = express();

// Configure CORS
const corsOptions = {
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

// Handle preflight requests
app.options('*', cors(corsOptions));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/timetables', timetableRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/faculty-module', facultyModuleRoutes);
app.use('/api/scheduler', schedulerRoutes);

const { morganMiddleware } = require('./middleware/logger');
app.use(morganMiddleware);

const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

// MongoDB connection options
const mongoOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
};

console.log('Attempting to connect to MongoDB...');

mongoose.connect(process.env.MONGODB_URI, mongoOptions)
  .then(() => {
    console.log('Successfully connected to MongoDB');
    const PORT = process.env.PORT || 5001;
    app.listen(PORT, () => {
      console.log(`Backend server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    if (err.name === 'MongoNetworkError') {
      console.error('Network error - Please check if MongoDB is running and accessible');
    } else if (err.name === 'MongoServerSelectionError') {
      console.error('Server selection error - Please check your MongoDB connection string');
    }
    process.exit(1);
  });

// Handle process termination
process.on('SIGINT', () => {
  mongoose.connection.close(() => {
    console.log('MongoDB connection closed through app termination');
    process.exit(0);
  });
});
