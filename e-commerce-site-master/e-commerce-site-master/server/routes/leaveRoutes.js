// Leave Routes
// This module defines the routes for leave-related operations.
// It handles applying leaves, retrieving leave records, updating leave status, and statistics.

const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');

// Route for applying a new leave
router.post('/apply',leaveController.leaveApply);
// Route for retrieving leaves by employee
router.get('/', leaveController.getLeavesByEmployee);
// Route for retrieving all leaves
router.get('/leave', leaveController.getAllLeaves);
// Route for updating leave status
router.put('/update-status', leaveController.updateLeaveStatus);
// Route for getting approved leaves today
router.get('/approved-leaves-today', leaveController.getApprovedLeavesToday);
// Route for getting leave counts
router.get('/leave-counts', leaveController.getLeaveCounts);
// Route for getting recent leaves
router.get('/recent', leaveController.getRecentLeaves);

module.exports = router;
