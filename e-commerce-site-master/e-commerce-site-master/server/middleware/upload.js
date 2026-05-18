// Upload Middleware
// This module configures Multer for handling file uploads.
// It defines storage settings for saving uploaded files to the server.

const multer = require('multer');
const path = require('path');

// Configure disk storage for uploaded files
const storage = multer.diskStorage({
  // Set the destination directory for uploaded files
  destination: './uploads/',
  // Generate a unique filename using timestamp and original file extension
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

// Create the Multer upload instance with the configured storage
const upload = multer({ storage: storage });

// Export the upload middleware for use in routes
module.exports = upload;
