// Import the MySQL2 module for database operations
const mysql = require('mysql2');

// Create a database connection using the provided configuration
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'data_user',
});

// Establish the connection to the MySQL database
db.connect(err => {
  if (err) {
    console.error('MySQL connection error:', err);
    return;
  }
  console.log('MySQL Connected...');
});

// Export the database connection object for use in other parts of the application
module.exports = db;
