const mongoose = require('mongoose');

/**
 * WorkerProfile Model - Extended profile for users with worker role
 * One-to-one with User (userId reference)
 */
const workerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  skill: {
    type: String,
    required: true,
    trim: true
  },
  village: {
    type: String,
    required: true,
    trim: true
  },
  pricePerService: {
    type: Number,
    required: true,
    min: 0
  },
  // Array of time slots e.g. ["9AM-12PM", "2PM-5PM"]
  availabilitySlots: [{
    type: String,
    trim: true
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt on save
workerProfileSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('WorkerProfile', workerProfileSchema);
