// Attendance Controller
// This module handles all attendance-related operations for the employee management system.
// It includes functions for clocking in/out, retrieving attendance records, and generating attendance statistics.

const db = require('../db');

exports.clockIn = (req, res) => {
  // Extract clock-in details from the request body
  const {
    companyName, department, firstName, lastName, email, employeeId, designation, clockInDate, clockInTime
  } = req.body;

  // Insert the clock-in record into the attendance table
  db.query(
    `INSERT INTO attendance (companyName, department, firstName, lastName, email, employeeId, designation, clockInDate, clockInTime)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [companyName, department, firstName, lastName, email, employeeId, designation, clockInDate, clockInTime],
    (error, results) => {
      if (error) {
        console.error('Clock-in error:', error);
        return res.status(500).json({ error: 'Failed to record clock-in' });
      }
      res.status(201).json({ message: 'Clock-in recorded' });
    }
  );
};

// Function to handle employee clock-out
// Updates the attendance record with clock-out time and calculates worked time
exports.clockOut = (req, res) => {
  // Extract clock-out details from the request body
  const { employeeId, companyName, clockOutTime, workedTime } = req.body;

  // Validate that all required fields are provided
  if (!employeeId || !companyName || !clockOutTime || !workedTime) {
    return res.status(400).json({ error: 'Missing required fields for clock-out.' });
  }

  // Query to find the most recent active clock-in record for the employee
  const query = `
    SELECT clockInTime FROM attendance 
    WHERE employeeId = ? AND companyName = ? AND clockOutTime IS NULL 
    ORDER BY clockInTime DESC LIMIT 1
  `;

  db.query(query, [employeeId, companyName], (error, results) => {
    if (error) {
      console.error('Database error during clock-out fetch:', error.message);
      return res.status(500).json({ error: 'Failed to fetch clock-in record.' });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: 'No active clock-in found for this user.' });
    }

    const clockInTime = results[0].clockInTime;
    if (new Date(`1970-01-01T${clockOutTime}Z`) <= new Date(`1970-01-01T${clockInTime}Z`)) {
      return res.status(400).json({ error: 'Clock-out time must be after clock-in time.' });
    }

    const updateQuery = `
      UPDATE attendance
      SET clockOutTime = ?, workedTime = ?
      WHERE employeeId = ? AND companyName = ? AND clockOutTime IS NULL
      ORDER BY clockInTime DESC LIMIT 1
    `;

    // Execute the update query to record clock-out
    db.query(updateQuery, [clockOutTime, workedTime, employeeId, companyName], (error, results) => {
      if (error) {
        console.error('Database error during clock-out update:', error.message);
        return res.status(500).json({ error: 'Failed to record clock-out.' });
      }

      // Check if any rows were affected (i.e., if the update was successful)
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'No active clock-in found to update.' });
      }

      res.json({ message: 'Clock-out successfully recorded.' });
    });
  });
};

exports.getAllAttendances = (req, res) => {
    const { companyName } = req.query; 

    if (!companyName) {
        return res.status(400).json({ error: 'Company name is required' });
    }

    const sql = 'SELECT * FROM attendance WHERE companyName = ? ORDER BY clockInDate DESC';
    
    db.query(sql, [companyName], (err, results) => {
        if (err) {
            console.error('Error fetching attendance records:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
};

// Function to retrieve attendance statistics for a specific company
// Calculates on-time arrivals, late arrivals, and total attendance over the last 7 days
exports.getAttendanceStats = (req, res) => {
    // Extract company name from query parameters
    const { companyName } = req.query;

    // Validate that company name is provided
    if (!companyName) {
        return res.status(400).json({ error: 'Company name is required' });
    }

    // SQL query to calculate attendance stats for the last 7 days
    // On-time: clock-in before or at 09:30:00, Late: after 09:30:00
    const sql = `
        SELECT
            DATE(clockInDate) as date,
            SUM(CASE WHEN TIME(clockInTime) <= '09:30:00' THEN 1 ELSE 0 END) as onTime,
            SUM(CASE WHEN TIME(clockInTime) > '09:30:00' THEN 1 ELSE 0 END) as late,
            COUNT(*) as total
        FROM attendance
        WHERE companyName = ?
          AND clockInDate >= DATE_SUB(CURRENT_DATE(), INTERVAL 6 DAY)
        GROUP BY DATE(clockInDate)
        ORDER BY date ASC
    `;

    // Execute the query
    db.query(sql, [companyName], (err, results) => {
        if (err) {
            console.error('Error fetching attendance stats:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
};
