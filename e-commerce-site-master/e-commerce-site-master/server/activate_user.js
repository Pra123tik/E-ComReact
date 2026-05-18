// Import MySQL module
const mysql = require('mysql2');

// Create database connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'data_user'
});

// Connect to database and activate user
db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database.');

  // Update query to set exists to 1 for specific email
  const query = "UPDATE users SET `exists` = 1 WHERE email = ?";
  db.query(query, ['employee6@mindnerves.com'], (err, results) => {
    if (err) {
      console.error('Error updating user:', err);
    } else {
      console.log('User activated successfully:', results);
    }
    db.end(); // Close connection
  });
});
