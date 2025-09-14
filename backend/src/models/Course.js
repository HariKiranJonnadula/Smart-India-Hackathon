const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  courseCode: { type: String, required: true, unique: true, trim: true },
  title: { type: String, required: true, trim: true },
  credits: { type: Number, required: true, min: 1, max: 10 },
  elective: { type: Boolean, default: false },
  mandatory: { type: Boolean, default: true },
  department: { type: String, required: true, trim: true },
  prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  maxStudents: { type: Number, default: 50 },
  minStudents: { type: Number, default: 5 },
  duration: { type: Number, default: 1 }, // hours per week
  labRequired: { type: Boolean, default: false },
  roomType: { type: String, enum: ['lecture', 'lab', 'seminar', 'workshop'], default: 'lecture' },
  skillBased: { type: Boolean, default: false }, // NEP 2020 skill-based modules
  multidisciplinary: { type: Boolean, default: false }, // Cross-department courses
  semester: { type: Number, required: true },
  academicYear: { type: String, required: true },
  description: { type: String, trim: true },
  learningOutcomes: [{ type: String, trim: true }],
  assessmentPattern: {
    internal: { type: Number, default: 30 },
    external: { type: Number, default: 70 }
  }
}, { timestamps: true });

courseSchema.index({ courseCode: 1 });
courseSchema.index({ title: 1 });
courseSchema.index({ department: 1 });
courseSchema.index({ semester: 1 });
courseSchema.index({ academicYear: 1 });
module.exports = mongoose.model('Course', courseSchema);
