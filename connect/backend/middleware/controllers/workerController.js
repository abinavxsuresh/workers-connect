const WorkerProfile = require('../models/WorkerProfile');
const User = require('../models/User');

/**
 * Create worker profile (only for worker role)
 */
exports.createProfile = async (req, res) => {
  try {
    if (req.user.role !== 'worker') {
      return res.status(403).json({ message: 'Only workers can create a worker profile.' });
    }
    const { name, skill, village, pricePerService, availabilitySlots } = req.body;
    if (!name || !skill || !village || pricePerService === undefined) {
      return res.status(400).json({ message: 'Name, skill, village and pricePerService are required.' });
    }
    const existing = await WorkerProfile.findOne({ userId: req.user.id });
    if (existing) {
      return res.status(400).json({ message: 'Profile already exists. Use edit to update.' });
    }
    const profile = await WorkerProfile.create({
      userId: req.user.id,
      name,
      skill,
      village,
      pricePerService: Number(pricePerService),
      availabilitySlots: Array.isArray(availabilitySlots) ? availabilitySlots : []
    });
    res.status(201).json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create profile.' });
  }
};

/**
 * Update worker profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const profile = await WorkerProfile.findOne({ userId: req.user.id });
    if (!profile) return res.status(404).json({ message: 'Worker profile not found.' });
    const { name, skill, village, pricePerService, availabilitySlots } = req.body;
    if (name !== undefined) profile.name = name;
    if (skill !== undefined) profile.skill = skill;
    if (village !== undefined) profile.village = village;
    if (pricePerService !== undefined) profile.pricePerService = Number(pricePerService);
    if (availabilitySlots !== undefined) profile.availabilitySlots = Array.isArray(availabilitySlots) ? availabilitySlots : profile.availabilitySlots;
    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update profile.' });
  }
};

/**
 * Get current user's worker profile
 */
exports.getMyProfile = async (req, res) => {
  try {
    const profile = await WorkerProfile.findOne({ userId: req.user.id });
    if (!profile) return res.status(404).json({ message: 'Worker profile not found.' });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to get profile.' });
  }
};

/**
 * Get all workers (for customers) - with optional search and filter
 */
exports.getAllWorkers = async (req, res) => {
  try {
    const { skill, village } = req.query;
    const filter = {};
    if (skill) filter.skill = new RegExp(skill, 'i');
    if (village) filter.village = new RegExp(village, 'i');
    const workers = await WorkerProfile.find(filter).populate('userId', 'email');
    res.json(workers);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to get workers.' });
  }
};

/**
 * Get single worker by profile id (for booking page)
 */
exports.getWorkerById = async (req, res) => {
  try {
    const profile = await WorkerProfile.findById(req.params.id).populate('userId', 'email');
    if (!profile) return res.status(404).json({ message: 'Worker not found.' });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to get worker.' });
  }
};
