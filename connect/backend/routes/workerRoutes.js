const express = require('express');
const router = express.Router();
const workerController = require('../controllers/workerController');
const { protect } = require('../middleware/auth');

// Protected - worker only for create/update/getMyProfile
router.post('/profile', protect, workerController.createProfile);
router.put('/profile', protect, workerController.updateProfile);
router.get('/profile', protect, workerController.getMyProfile);

// Public - list all workers (for customers), get by id for booking
router.get('/', workerController.getAllWorkers);
router.get('/:id', workerController.getWorkerById);

module.exports = router;
