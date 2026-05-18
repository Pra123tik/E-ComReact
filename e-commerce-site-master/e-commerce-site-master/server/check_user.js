// Import MySQL module
const mysql = require('mysql2');

// Create database connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'data_user'
});

// Connect to database and check user
db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database.');

  // Select query to get user data by email
  const query = "SELECT * FROM users WHERE email = ?";
  db.query(query, ['employee6@mindnerves.com'], (err, results) => {
    if (err) {
      console.error('Error querying user:', err);
    } else {
      console.log('User data:', results);
    }
    db.end(); // Close connection
  });
});
