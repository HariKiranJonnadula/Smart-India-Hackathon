const Room = require('../models/Room');
const { validationResult } = require('express-validator');

// Get all rooms with filtering and pagination
exports.getRooms = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      type, 
      department, 
      building,
      status,
      capacity_min,
      capacity_max,
      search 
    } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (department) filter.department = department;
    if (building) filter.building = building;
    if (status) filter.status = status;
    if (capacity_min || capacity_max) {
      filter.capacity = {};
      if (capacity_min) filter.capacity.$gte = parseInt(capacity_min);
      if (capacity_max) filter.capacity.$lte = parseInt(capacity_max);
    }
    if (search) {
      filter.$or = [
        { roomNumber: { $regex: search, $options: 'i' } },
        { building: { $regex: search, $options: 'i' } },
        { equipment: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const rooms = await Room.find(filter)
      .sort({ building: 1, floor: 1, roomNumber: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Room.countDocuments(filter);

    res.json({
      rooms,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (err) {
    next(err);
  }
};

// Get room by ID
exports.getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    res.json(room);
  } catch (err) {
    next(err);
  }
};

// Create new room
exports.createRoom = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const room = new Room(req.body);
    await room.save();
    
    res.status(201).json({
      message: 'Room created successfully',
      room
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: 'Room number already exists',
        field: 'roomNumber'
      });
    }
    next(err);
  }
};

// Update room
exports.updateRoom = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const room = await Room.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    res.json({
      message: 'Room updated successfully',
      room
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: 'Room number already exists',
        field: 'roomNumber'
      });
    }
    next(err);
  }
};

// Delete room
exports.deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if room is being used in timetables
    const Timetable = require('../models/Timetable');
    const timetableCount = await Timetable.countDocuments({ roomId: req.params.id });
    
    if (timetableCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete room. It is being used in timetables.',
        timetableCount
      });
    }

    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Room deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// Get rooms by type
exports.getRoomsByType = async (req, res, next) => {
  try {
    const { type } = req.params;
    const { department, building, available } = req.query;
    
    const filter = { type };
    if (department) filter.department = department;
    if (building) filter.building = building;
    if (available === 'true') filter.status = 'available';
    
    const rooms = await Room.find(filter)
      .sort({ building: 1, floor: 1, roomNumber: 1 });
    
    res.json(rooms);
  } catch (err) {
    next(err);
  }
};

// Get rooms by department
exports.getRoomsByDepartment = async (req, res, next) => {
  try {
    const { department } = req.params;
    const { type, available } = req.query;
    
    const filter = { department };
    if (type) filter.type = type;
    if (available === 'true') filter.status = 'available';
    
    const rooms = await Room.find(filter)
      .sort({ building: 1, floor: 1, roomNumber: 1 });
    
    res.json(rooms);
  } catch (err) {
    next(err);
  }
};

// Get available rooms for a specific time slot
exports.getAvailableRooms = async (req, res, next) => {
  try {
    const { day, timeSlot, type, capacity, department } = req.query;
    
    if (!day || !timeSlot) {
      return res.status(400).json({ 
        message: 'Day and timeSlot are required' 
      });
    }

    const Timetable = require('../models/Timetable');
    
    // Get rooms that are booked at this time
    const bookedRooms = await Timetable.find({
      day,
      timeSlot,
      status: { $in: ['scheduled', 'ongoing'] }
    }).distinct('roomId');
    
    // Find available rooms
    const filter = {
      _id: { $nin: bookedRooms },
      status: 'available'
    };
    
    if (type) filter.type = type;
    if (capacity) filter.capacity = { $gte: parseInt(capacity) };
    if (department) filter.department = department;
    
    const availableRooms = await Room.find(filter)
      .sort({ capacity: 1, roomNumber: 1 });
    
    res.json(availableRooms);
  } catch (err) {
    next(err);
  }
};

// Update room status
exports.updateRoomStatus = async (req, res, next) => {
  try {
    const { status, reason } = req.body;
    
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { 
        status,
        ...(reason && { 
          $push: { 
            maintenanceSchedule: { 
              startDate: new Date(),
              reason 
            }
          }
        })
      },
      { new: true, runValidators: true }
    );
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    res.json({
      message: 'Room status updated successfully',
      room
    });
  } catch (err) {
    next(err);
  }
};

// Get room utilization
exports.getRoomUtilization = async (req, res, next) => {
  try {
    const { academicYear, semester } = req.query;
    
    const Timetable = require('../models/Timetable');
    
    const utilization = await Timetable.aggregate([
      {
        $match: {
          ...(academicYear && { academicYear }),
          ...(semester && { semester: parseInt(semester) })
        }
      },
      {
        $group: {
          _id: '$roomId',
          totalHours: { $sum: 1 },
          days: { $addToSet: '$day' },
          timeSlots: { $addToSet: '$timeSlot' }
        }
      },
      {
        $lookup: {
          from: 'rooms',
          localField: '_id',
          foreignField: '_id',
          as: 'room'
        }
      },
      {
        $unwind: '$room'
      },
      {
        $project: {
          roomId: '$_id',
          roomNumber: '$room.roomNumber',
          building: '$room.building',
          type: '$room.type',
          capacity: '$room.capacity',
          totalHours: 1,
          workingDays: { $size: '$days' },
          uniqueTimeSlots: { $size: '$timeSlots' },
          utilizationPercent: {
            $multiply: [
              { $divide: ['$totalHours', 30] }, // Assuming 30 total possible slots per week
              100
            ]
          }
        }
      },
      { $sort: { totalHours: -1 } }
    ]);
    
    res.json(utilization);
  } catch (err) {
    next(err);
  }
};

// Get room statistics
exports.getRoomStatistics = async (req, res, next) => {
  try {
    const stats = await Room.aggregate([
      {
        $group: {
          _id: null,
          totalRooms: { $sum: 1 },
          totalCapacity: { $sum: '$capacity' },
          avgCapacity: { $avg: '$capacity' },
          byType: {
            $push: {
              type: '$type',
              roomNumber: '$roomNumber'
            }
          },
          byStatus: {
            $push: {
              status: '$status',
              roomNumber: '$roomNumber'
            }
          },
          multimediaRooms: { $sum: { $cond: ['$multimedia', 1, 0] } },
          accessibleRooms: { $sum: { $cond: ['$accessibility', 1, 0] } }
        }
      }
    ]);

    const typeStats = await Room.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalCapacity: { $sum: '$capacity' },
          avgCapacity: { $avg: '$capacity' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const buildingStats = await Room.aggregate([
      {
        $group: {
          _id: '$building',
          count: { $sum: 1 },
          totalCapacity: { $sum: '$capacity' },
          floors: { $addToSet: '$floor' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      overall: stats[0] || {
        totalRooms: 0,
        totalCapacity: 0,
        avgCapacity: 0,
        multimediaRooms: 0,
        accessibleRooms: 0
      },
      byType: typeStats,
      byBuilding: buildingStats
    });
  } catch (err) {
    next(err);
  }
};

// Search rooms by multiple criteria
exports.searchRooms = async (req, res, next) => {
  try {
    const { 
      query, 
      type, 
      department, 
      building, 
      floor,
      capacity_min, 
      capacity_max,
      multimedia,
      accessibility,
      airConditioned,
      internet,
      status
    } = req.query;

    const filter = {};
    
    if (query) {
      filter.$or = [
        { roomNumber: { $regex: query, $options: 'i' } },
        { building: { $regex: query, $options: 'i' } },
        { equipment: { $in: [new RegExp(query, 'i')] } }
      ];
    }
    
    if (type) filter.type = type;
    if (department) filter.department = department;
    if (building) filter.building = building;
    if (floor) filter.floor = parseInt(floor);
    if (multimedia !== undefined) filter.multimedia = multimedia === 'true';
    if (accessibility !== undefined) filter.accessibility = accessibility === 'true';
    if (airConditioned !== undefined) filter.airConditioned = airConditioned === 'true';
    if (internet !== undefined) filter.internet = internet === 'true';
    if (status) filter.status = status;
    
    if (capacity_min || capacity_max) {
      filter.capacity = {};
      if (capacity_min) filter.capacity.$gte = parseInt(capacity_min);
      if (capacity_max) filter.capacity.$lte = parseInt(capacity_max);
    }

    const rooms = await Room.find(filter)
      .sort({ building: 1, floor: 1, roomNumber: 1 });

    res.json(rooms);
  } catch (err) {
    next(err);
  }
};