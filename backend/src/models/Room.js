const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true, trim: true },
  capacity: { type: Number, required: true, min: 1 },
  type: { type: String, enum: ['lecture', 'lab', 'seminar', 'workshop', 'conference'], required: true },
  department: { type: String, required: true, trim: true },
  floor: { type: Number, required: true },
  building: { type: String, required: true, trim: true },
  equipment: [{ type: String, trim: true }], // Lab equipment, projectors, etc.
  accessibility: { type: Boolean, default: true }, // Wheelchair accessible
  airConditioned: { type: Boolean, default: false },
  multimedia: { type: Boolean, default: false }, // Has projector, smart board, etc.
  internet: { type: Boolean, default: true },
  status: { type: String, enum: ['available', 'maintenance', 'occupied'], default: 'available' },
  maintenanceSchedule: [{
    startDate: { type: Date },
    endDate: { type: Date },
    reason: { type: String }
  }]
}, { timestamps: true });

roomSchema.index({ roomNumber: 1 });
roomSchema.index({ type: 1 });
roomSchema.index({ department: 1 });
roomSchema.index({ building: 1 });
roomSchema.index({ status: 1 });
module.exports = mongoose.model('Room', roomSchema);
