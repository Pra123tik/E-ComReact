// Import required modules for database operations and password hashing
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

// Create a database connection to the MySQL database
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'data_user'
});

// Establish the database connection
db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database.');

// Hash the default password for the new user
  const hashedPassword = bcrypt.hashSync('Pass@123', 10);
  // Define the SQL query to insert a new user into the users table
  const insertQuery = `INSERT INTO users (email, password, role, companyName, employeeId, firstName, lastName, \`exists\`) VALUES (?, ?, 'Employee', 'MindNerves', 'MN006', 'Employee', 'Six', 1)`;

// Execute the insert query with the provided email and hashed password
  db.query(insertQuery, ['employee6@mindnerves.com', hashedPassword], (err, results) => {
    if (err) {
      console.error('Error inserting user:', err);
    } else {
      console.log('User inserted successfully.');
    }
    // Close the database connection
    db.end();
  });
});
