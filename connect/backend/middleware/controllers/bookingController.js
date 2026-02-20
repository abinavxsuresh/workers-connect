const Booking = require('../models/Booking');
const WorkerProfile = require('../models/WorkerProfile');

/**
 * Create booking (customer books a worker)
 */
exports.createBooking = async (req, res) => {
  try {
    const { workerId, selectedTimeSlot, date } = req.body;
    if (!workerId || !selectedTimeSlot || !date) {
      return res.status(400).json({ message: 'workerId, selectedTimeSlot and date are required.' });
    }
    // workerId here is WorkerProfile._id (we use it to get the user id for the worker)
    const workerProfile = await WorkerProfile.findById(workerId);
    if (!workerProfile) return res.status(404).json({ message: 'Worker not found.' });
    const actualWorkerUserId = workerProfile.userId;
    const booking = await Booking.create({
      customerId: req.user.id,
      workerId: actualWorkerUserId,
      selectedTimeSlot,
      date: new Date(date),
      status: 'pending'
    });
    const populated = await Booking.findById(booking._id)
      .populate('customerId', 'email')
      .populate('workerId', 'email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create booking.' });
  }
};

/**
 * Get bookings for current user (worker sees their bookings, customer sees their bookings)
 */
exports.getMyBookings = async (req, res) => {
  try {
    const query = req.user.role === 'worker'
      ? { workerId: req.user.id }
      : { customerId: req.user.id };
    const bookings = await Booking.find(query)
      .populate('customerId', 'email')
      .populate('workerId', 'email')
      .sort({ date: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to get bookings.' });
  }
};

/**
 * Update booking status (e.g. worker confirms or completes)
 */
exports.updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (req.user.role === 'worker' && String(booking.workerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only update your own bookings.' });
    }
    const { status } = req.body;
    if (status && ['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      booking.status = status;
      await booking.save();
    }
    const updated = await Booking.findById(booking._id)
      .populate('customerId', 'email')
      .populate('workerId', 'email');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update booking.' });
  }
};
