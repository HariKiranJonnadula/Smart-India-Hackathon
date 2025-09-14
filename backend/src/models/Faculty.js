const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  department: { type: String, required: true, trim: true },
  subjects: [{ type: String, trim: true }], // Subjects they can teach
  availability: [{
    day: { type: String, required: true },
    timeSlots: [{ type: String, required: true }]
  }],
  maxHoursPerWeek: { type: Number, default: 20 },
  preferredTimeSlots: [{ type: String }],
  qualifications: [{ type: String, trim: true }],
  experience: { type: Number, default: 0 }, // years of experience
  designation: { type: String, enum: ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer'], default: 'Lecturer' },
  specialization: [{ type: String, trim: true }],
  multidisciplinary: { type: Boolean, default: false }, // Can teach cross-department courses
  skillBasedModules: [{ type: String, trim: true }], // NEP 2020 skill-based teaching
  researchAreas: [{ type: String, trim: true }],
  phone: { type: String, trim: true },
  office: { type: String, trim: true }
}, { timestamps: true });

facultySchema.index({ name: 1 });
facultySchema.index({ department: 1 });
facultySchema.index({ email: 1 });
facultySchema.index({ subjects: 1 });
module.exports = mongoose.model('Faculty', facultySchema);
