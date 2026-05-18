// Leave Controller
// This module handles all leave-related operations for the employee management system.
// It includes functions for applying leaves, retrieving leave records, updating leave status, and generating leave statistics.

/**
 * Leave Controller - Handles all leave-related operations for the Employee Management System
 * This module provides functions for creating, retrieving, updating, and managing leave requests.
 */

const db = require('../db'); // Database connection module

// Function to apply for a leave
/**
 * Handles leave application submission
 * @param {Object} req - Express request object containing leave details in body
 * @param {Object} res - Express response object
 */
exports.leaveApply=(req, res) => {
    console.log('Received leave application data:', req.body);
    // Extract leave details from request body
    const { employeeId, companyName,leaveType, startDate, endDate, reason, onlyTomorrow, halfDay } = req.body;

    // SQL query to insert new leave record with default status 'Pending'
    const sql = `INSERT INTO leaves (employeeId, leave_type, start_date, end_date, reason, only_tomorrow, half_day, status, companyName)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`;

    // Execute database query with parameterized values to prevent SQL injection
    db.query(sql, [employeeId, leaveType, startDate, endDate, reason, onlyTomorrow, halfDay, companyName], (err, result) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: "Database error" });
      }
      // Return success response with inserted leave ID
      res.status(201).json({ message: "Leave applied successfully", leaveId: result.insertId });
    });
};

/**
 * Retrieves all leave records for a specific company
 * @param {Object} req - Express request object with companyName in query
 * @param {Object} res - Express response object
 */
exports.getAllLeaves = (req, res) => {
    // Extract company name from query parameters
    const { companyName } = req.query;

    // Validate required parameter
    if (!companyName) {
        return res.status(400).json({ error: 'Company name is required' });
    }

    // SQL query to fetch all leaves for the company, ordered by creation date descending
    const sql = 'SELECT * FROM leaves WHERE companyName = ? ORDER BY created_at DESC';

    // Execute query with company name parameter
    db.query(sql, [companyName], (err, results) => {
        if (err) {
            console.error('Error fetching leave records:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        // Return all leave records as JSON
        res.json(results);
    });
};

exports.getRecentLeaves = (req, res) => {
  const { employeeId, companyName } = req.query;

  if (!employeeId || !companyName) {
    return res.status(400).json({ error: "Employee ID and Company Name are required" });
  }

  const query = `
    SELECT * FROM leaves 
    WHERE employeeId = ? 
    AND companyName = ?
    AND (start_date < NOW() OR start_date > NOW()) 
    ORDER BY start_date DESC 
    LIMIT 4
  `;

  db.query(query, [employeeId, companyName], (err, results) => {
    if (err) {
      console.error("Error fetching recent leaves:", err);
      return res.status(500).json({ message: "Internal Server Error" });
    }
    res.status(200).json(results);
  });
};

exports.getLeaveCounts = (req, res) => {
  const { companyName } = req.query;

  if (!companyName) {
    return res.status(400).json({ error: 'Company name is required' });
  }

  const query = `
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) as approved,
      SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) as rejected
    FROM leaves
    WHERE companyName = ?
  `;

  db.query(query, [companyName], (err, results) => {
    if (err) {
      console.error('Database query error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results[0]);
  });
};


exports.updateLeaveStatus = (req, res) => {
    const { leaveId, status } = req.body;

    if (!leaveId || !status) {
        return res.status(400).json({ error: 'Leave ID and status are required' });
    }

    const sql = 'UPDATE leaves SET status = ? WHERE id = ?';
    db.query(sql, [status, leaveId], (err, result) => {
        if (err) {
            console.error('Error updating leave status:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ message: `Leave ${status} successfully!` });
    });
};

exports.getLeavesByEmployee = (req, res) => {
    const { employeeId,companyName } = req.query;

    if (!employeeId) {
        return res.status(400).json({ message: "Employee ID is required" });
    }

    const query = "SELECT * FROM leaves WHERE employeeId = ? AND companyName = ? ORDER BY created_at DESC";
    db.query(query, [employeeId, companyName], (err, results) => {
        if (err) {
            console.error("Error fetching leaves:", err);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        res.status(200).json(results);
    });
};

exports.getApprovedLeavesToday = (req, res) => {
    const { companyName, year } = req.query;

    if (!companyName || !year) {
        return res.status(400).json({ error: "Missing required parameters" });
    }

    const today = new Date();
    const currentDate = today.getDate();
    const currentMonth = today.getMonth() + 1; 

    const query = `
        SELECT COUNT(*) AS leaveCount 
        FROM leaves 
        WHERE companyName = ? 
        AND status = 'approved' 
        AND YEAR(start_date) = ? 
        AND MONTH(start_date) = ? 
        AND DAY(start_date) = ?
    `;

    db.query(query, [companyName, year, currentMonth, currentDate], (err, results) => {
        if (err) {
            console.error('Error fetching approved leaves:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }
        res.json({ leaveCount: results[0].leaveCount });
    });
};