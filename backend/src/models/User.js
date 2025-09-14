const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    match: [/.+@.+\..+/, 'Invalid email format']
  },
  role: { type: String, enum: ['admin', 'faculty', 'student'], required: true },
  passwordHash: { type: String, required: true, minlength: 8 },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  
  // Student-specific fields (NEP 2020 compliant)
  studentId: { type: String, unique: true, sparse: true },
  department: { type: String, trim: true },
  semester: { type: Number },
  academicYear: { type: String },
  enrollmentYear: { type: Number },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  
  // Course management
  electives: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  selectedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  creditLimit: { type: Number, default: 24 },
  currentCredits: { type: Number, default: 0 },
  
  // NEP 2020 Multidisciplinary features
  multidisciplinary: { type: Boolean, default: false },
  electiveCreditsRequired: { type: Number, default: 6 },
  skillBasedCredits: { type: Number, default: 0 },
  crossDepartmentCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  
  // Academic progress
  cgpa: { type: Number, min: 0, max: 10 },
  attendance: { type: Number, min: 0, max: 100 },
  academicStatus: { type: String, enum: ['active', 'probation', 'suspended'], default: 'active' },
  
  // Preferences
  preferredTimeSlots: [{ type: String }],
  preferredDays: [{ type: String }],
  
  // Additional info
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  bloodGroup: { type: String },
  emergencyContact: {
    name: { type: String },
    phone: { type: String },
    relation: { type: String }
  }
}, { timestamps: true });

// Index for password reset fields
userSchema.index({ resetPasswordToken: 1, resetPasswordExpires: 1 });
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ studentId: 1 });
userSchema.index({ department: 1 });
userSchema.index({ semester: 1 });
userSchema.index({ academicYear: 1 });
module.exports = mongoose.model('User', userSchema);
