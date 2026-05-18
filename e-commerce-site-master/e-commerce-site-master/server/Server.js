// Import required modules
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config(); // Load environment variables
require('./db'); // Connect to database

const app = express(); // Create Express app
/** Backend server running port on 5000 */
const port = 5000;

/** Allow requests from different origins */
app.use(cors());
app.use(bodyParser.json()); // Parse JSON bodies
app.use('/uploads', express.static('uploads')); // Serve static files from uploads

// Import and use route modules
const userRoutes = require('./routes/userRoutes');
app.use('/api', userRoutes); // User-related routes

const leaveRoutes = require('./routes/leaveRoutes');
app.use('/api/leaves', leaveRoutes); // Leave-related routes

const attendanceRoutes = require('./routes/attendanceRoutes');
app.use('/api/attendance', attendanceRoutes); // Attendance-related routes

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
