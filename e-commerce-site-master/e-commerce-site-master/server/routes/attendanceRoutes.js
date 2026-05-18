// Attendance Routes
// This module defines the routes for attendance-related operations.
// It handles clock-in, clock-out, retrieving attendance records, and statistics.

const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

// Route for clocking in an employee
router.post('/clock-in', attendanceController.clockIn);
// Route for clocking out an employee
router.patch('/clock-out', attendanceController.clockOut);
// Route for retrieving all attendance records
router.get('/', attendanceController.getAllAttendances);
// Route for retrieving attendance statistics
router.get('/stats', attendanceController.getAttendanceStats);

module.exports = router;
