const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'ownerModel' },
  ownerModel: { type: String, required: true, enum: ['User', 'Faculty'] },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  day: { type: String, required: true, trim: true },
  timeSlot: { type: String, required: true, trim: true },
  startTime: { type: String, required: true }, // e.g., "09:00"
  endTime: { type: String, required: true },   // e.g., "10:00"
  academicYear: { type: String, required: true },
  semester: { type: Number, required: true },
  week: { type: Number, default: 1 }, // Week number in semester
  status: { type: String, enum: ['scheduled', 'ongoing', 'completed', 'cancelled'], default: 'scheduled' },
  attendance: { type: Number, default: 0 }, // Number of students present
  notes: { type: String, trim: true },
  isRescheduled: { type: Boolean, default: false },
  originalSchedule: { type: mongoose.Schema.Types.ObjectId, ref: 'Timetable' }, // For rescheduled classes
  generatedBy: { type: String, enum: ['manual', 'ai_genetic', 'ai_constraint'], default: 'manual' },
  constraints: {
    noConflicts: { type: Boolean, default: true },
    roomCapacity: { type: Boolean, default: true },
    facultyAvailability: { type: Boolean, default: true },
    studentAvailability: { type: Boolean, default: true }
  }
}, { timestamps: true });

timetableSchema.index({ ownerId: 1 });
timetableSchema.index({ courseId: 1 });
timetableSchema.index({ facultyId: 1 });
timetableSchema.index({ roomId: 1 });
timetableSchema.index({ day: 1 });
timetableSchema.index({ timeSlot: 1 });
timetableSchema.index({ academicYear: 1 });
timetableSchema.index({ semester: 1 });
timetableSchema.index({ status: 1 });
module.exports = mongoose.model('Timetable', timetableSchema);
