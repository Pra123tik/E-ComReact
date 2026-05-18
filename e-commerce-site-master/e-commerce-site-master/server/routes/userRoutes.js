// userRoutes.js - Defines routes for user-related operations in the Employee Management System
// This file handles user registration, login, profile updates, and various user data retrieval endpoints

// Import Express framework for routing
const express = require('express');
// Create a new router instance
const router = express.Router();
// Import multer middleware for handling file uploads
const upload = require('../middleware/upload');
// Import user controller functions
const userController = require('../controllers/userController');
// Import authentication middleware to verify JWT tokens
const { verifyToken } = require("../middleware/authMiddleware");

// POST /users/register - Register a new user without photo upload
router.post('/users/register', userController.registerUser);
// POST /users/registers - Register a new user with photo upload (single file)
router.post('/users/registers', upload.single('photo'), userController.registerUsers);
// POST /login - Authenticate user and return JWT token
router.post('/login',userController.loginUser);
// PATCH /users/update - Update user profile (requires authentication)
router.patch('/users/update', verifyToken, userController.updateUser);
// PATCH /users/update-photo - Update user profile photo (requires file upload)
router.patch('/users/update-photo', upload.single('photo'), userController.updateUserPhoto);
// GET /users - Retrieve all users (requires authentication)
router.get('/users', verifyToken, userController.getUsers);
// GET /users/employees - Retrieve list of employees
router.get('/users/employees', userController.getUsersList);
// GET /users-by-month - Retrieve users grouped by registration month
router.get('/users-by-month', userController.getUsersByMonth);
// GET /users-by-location - Retrieve users grouped by location
router.get('/users-by-location',  userController.getUsersByLocation);
// GET /users-by-genders - Retrieve users grouped by gender
router.get('/users-by-genders', userController.getUsersByGenders);
// GET /users-by-departments - Retrieve users grouped by department
router.get('/users-by-departments', userController.getUsersByDepartments);
// PUT /users/:id - Update user details by ID (supports photo upload)
router.put('/users/:id', upload.single('photo'), userController.updateUserDetails);
// PATCH /users/:id - Toggle user existence status (activate/deactivate)
router.patch('/users/:id', userController.toggleUserExists);
// GET /users/next-employee-id - Get the next available employee ID
router.get('/users/next-employee-id', userController.getNextEmployeeId);

// Export the router for use in the main application
module.exports = router;
