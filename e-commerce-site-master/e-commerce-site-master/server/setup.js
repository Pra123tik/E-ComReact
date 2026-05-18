// Import required modules for database operations, file system access, path manipulation, and password hashing
const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');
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

// Read the SQL setup file synchronously
  const sqlFile = path.join(__dirname, 'database_setup.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');

// Split the SQL content into individual queries, filtering out empty ones
  const queries = sql.split(';').filter(query => query.trim().length > 0);

// Initialize query index and define a recursive function to execute queries sequentially
  let queryIndex = 0;
  const executeNextQuery = () => {
// Check if all queries have been executed
    if (queryIndex >= queries.length) {
      // After all setup queries, add joiningDate column if not exists
      const alterQuery = `ALTER TABLE users ADD COLUMN IF NOT EXISTS joiningDate DATE`;
      db.query(alterQuery, (err, results) => {
        if (err) {
          console.error('Error adding joiningDate column:', err);
        } else {
          console.log('joiningDate column added or already exists.');
        }
        // Hash the default password for managers
        const hashedPassword = bcrypt.hashSync('Pass@123', 10);
        // Insert or update the first default manager
        const insertQuery1 = `INSERT INTO users (email, password, role, companyName, employeeId, firstName, lastName, \`exists\`) VALUES (?, ?, 'Manager', 'MindNerves', 'MN001', 'Default', 'Manager', 1) ON DUPLICATE KEY UPDATE password = VALUES(password), role = VALUES(role), companyName = VALUES(companyName), employeeId = VALUES(employeeId), firstName = VALUES(firstName), lastName = VALUES(lastName), \`exists\` = VALUES(\`exists\`)`;
        db.query(insertQuery1, ['manager@mindnerves.com', hashedPassword], (err, results) => {
          if (err) {
            console.error('Error inserting default manager:', err);
          } else {
            console.log('Default manager inserted or already exists.');
          }
          // Insert or update the second default manager
          const insertQuery2 = `INSERT INTO users (email, password, role, companyName, employeeId, firstName, lastName, \`exists\`) VALUES (?, ?, 'Manager', 'MindNerves', 'MN003', 'Manager', 'One', 1) ON DUPLICATE KEY UPDATE password = VALUES(password), role = VALUES(role), companyName = VALUES(companyName), employeeId = VALUES(employeeId), firstName = VALUES(firstName), lastName = VALUES(lastName), \`exists\` = VALUES(\`exists\`)`;
          db.query(insertQuery2, ['manager1@gmail.com', hashedPassword], (err, results) => {
            if (err) {
              console.error('Error inserting manager1:', err);
            } else {
              console.log('Manager1 inserted or already exists.');
            }
            // Close the database connection
            db.end(err => {
              if (err) {
                console.error('Error closing database connection:', err);
              } else {
                console.log('Database setup completed.');
              }
            });
          });
        });
      });
      return;
    }

    // Get the current query to execute
    const query = queries[queryIndex];
    // Execute the query
    db.query(query, (err, results) => {
      if (err) {
        console.error(`Error executing query ${queryIndex + 1}:`, err);
      } else {
        console.log(`Query ${queryIndex + 1} executed successfully.`);
      }
      // Increment the query index and execute the next query
      queryIndex++;
      executeNextQuery();
    });
  };

  executeNextQuery();
});
