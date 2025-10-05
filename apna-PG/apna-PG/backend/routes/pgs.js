const express = require('express');
const pgController = require('../controllers/pgController');
const authController = require('../controllers/authController');

const router = express.Router();

// Public routes
router.get('/nearby', pgController.getNearbyPGs);
router.get('/:id', pgController.getPG);

// Protected routes
router.use(authController.protect);
router.post('/', pgController.createPG);
router.get('/', pgController.getMyPGs);
router.patch('/:id', pgController.updatePG);
router.delete('/:id', pgController.deletePG);

module.exports = router;