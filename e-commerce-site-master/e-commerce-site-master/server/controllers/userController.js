// User Controller
// This module handles all user-related operations for the employee management system.
// It includes functions for user registration, login, updating user details, fetching user data, and more.

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../db");
require("dotenv").config();
const nodemailer = require("nodemailer");

/**
 * Registers a new user with detailed information including profile photo
 * @param {Object} req - Express request object containing user details and file upload
 * @param {Object} res - Express response object
 */
exports.registerUsers = async (req, res) => {
  // Extract user details from request body
  const {
    firstName, lastName, email, phoneNumber, password, companyName, role,
    designation, department, jobLocation, dateOfBirth, bloodGroup,
    technicalSkills, employeeId, gender, confirmPassword, joiningDate
  } = req.body;

  // Validate required fields
  if (!password) {
    return res.status(400).json({ error: "Password is required" });
  }
  if (!confirmPassword) {
    return res.status(400).json({ error: "Confirm password is required" });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: "Passwords do not match" });
  }
  if (!req.file) {
    return res.status(400).json({ error: "Photo is required" });
  }

  // Construct photo path for uploaded file
  const photo = `/uploads/${req.file.filename}`;

  try {
    // Check if email already exists in database
    const checkEmailQuery = "SELECT email FROM users WHERE email = ?";
    db.query(checkEmailQuery, [email], async (err, results) => {
      if (err) {
        console.error("MySQL error:", err);
        return res.status(500).json({ error: "Database error", details: err.message });
      }
      if (results.length > 0) {
        return res.status(400).json({ error: "Email already exists" });
      }

      try {
        // Hash the password for security
        const hashedPassword = await bcrypt.hash(password, 10);

        // SQL query to insert new user with all details
        const insertQuery = `INSERT INTO users
          (firstName, lastName, email, phoneNumber, password, companyName, role,
           designation, department, jobLocation, dateOfBirth, bloodGroup, photo,
           technicalSkills, employeeId, gender, confirmPassword, joiningDate)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        // Execute insert query with parameterized values to prevent SQL injection
        db.query(
          insertQuery,
          [
            firstName, lastName, email, phoneNumber, hashedPassword, companyName,
            role, designation, department, jobLocation, dateOfBirth, bloodGroup,
            photo, technicalSkills, employeeId, gender, confirmPassword, joiningDate
          ],
          (err, result) => {
            if (err) {
              console.error("MySQL error:", err);
              return res.status(500).json({ error: "Failed to add user", details: err.message });
            }
            // Return success response
            res.status(201).json({ message: "User added successfully" });
          }
        );
      } catch (hashError) {
        console.error("Error hashing password:", hashError);
        return res.status(500).json({ error: "Error hashing password", details: hashError.message });
      }
    });
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
};

/**
 * Registers a new user with basic information, auto-generating employee ID
 * @param {Object} req - Express request object containing user details
 * @param {Object} res - Express response object
 */
exports.registerUser = async (req, res) => {
  console.log('Received registration data:', req.body);
  let { email, password, confirmPassword, companyName = "MindNerves", role } = req.body;
  companyName = "MindNerves";
  console.log('role:', role);

  if (!password) {
    return res.status(400).json({ error: "Password is required" });
  }
  if (!confirmPassword) {
    return res.status(400).json({ error: "Confirm password is required" });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: "Passwords do not match" });
  }

  try {
    const checkEmailQuery = "SELECT email FROM users WHERE email = ?";
    db.query(checkEmailQuery, [email], async (err, results) => {
      if (err) {
        console.error("MySQL error checking email:", err);
        return res.status(500).json({ error: "Database error" });
      }
      if (results.length > 0) {
        console.log("Email already exists:", email);
        return res.status(400).json({ error: "Email already exists" });
      }

      const getLastEmployeeQuery = `
        SELECT employeeId FROM users WHERE companyName = ? ORDER BY employeeId DESC LIMIT 1
      `;
      db.query(getLastEmployeeQuery, [companyName], async (err, results) => {
        if (err) {
          console.error("MySQL error:", err);
          return res.status(500).json({ error: "Error fetching last employee ID" });
        }

        let newEmployeeId;
        if (results.length > 0) {
          const lastEmployeeId = results[0].employeeId;
          const prefix = lastEmployeeId.slice(0, 2);
          const number = parseInt(lastEmployeeId.slice(2)) + 1;
          newEmployeeId = `${prefix}${number.toString().padStart(3, '0')}`;
        } else {
          newEmployeeId = companyName === "MindNerves" ? "MN001" : "KN001";
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const insertQuery = `INSERT INTO users
          (firstName, lastName, email, phoneNumber, password, companyName, role, designation, department, jobLocation, dateOfBirth, bloodGroup, photo, technicalSkills, employeeId, gender, confirmPassword, joiningDate)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        db.query(insertQuery,
          ['', '', email, null, hashedPassword, companyName, role, null, null, null, null, null, null, null, newEmployeeId, null, confirmPassword, null],
          (err, result) => {
            if (err) {
              console.error("MySQL error:", err);
              console.error("Insert values:", ['', '', email, null, hashedPassword, companyName, role, null, null, null, null, null, null, null, newEmployeeId, null, confirmPassword]);
              return res.status(500).json({ error: "Failed to add user", details: err.message });
            }
            res.status(201).json({ message: "User added successfully", employeeId: newEmployeeId });
          }
        );
      });
    });
  } catch (error) {
    console.error("Error hashing password:", error);
    res.status(500).json({ error: "Server error" });
  }
};



/**
 * Authenticates and logs in a user
 * @param {Object} req - Express request object containing email and password
 * @param {Object} res - Express response object
 */
exports.loginUser = (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt for email:', email);
  const query = "SELECT * FROM users WHERE email = ? AND `exists` = 1";
  db.query(query, [email], async (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: "Server error" });
    }
    if (results.length === 0) {
      console.log('User not found for email:', email);
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    const user = results[0];
    console.log('User found:', user.email, 'exists:', user.exists);
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match:', isMatch);
    let passwordValid = isMatch;
    if (!isMatch) {
      // Check if password is plain text (for previously added users)
      passwordValid = password === user.password;
      console.log('Plain text password match:', passwordValid);
    }
    if (!passwordValid) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role, companyName: user.companyName, department: user.department },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );
    const photoUrl = user.photo ? `${req.protocol}://${req.get("host")}${user.photo}` : null;
    res.status(200).json({
      success: true,
      token,
      role: user.role,
      photo: photoUrl,
      companyName: user.companyName,
      designation: user.designation,
      phoneNumber: user.phoneNumber,
      jobLocation: user.jobLocation,
      email: user.email,
      id: user.id,
      department: user.department,
      employeeId: user.employeeId,
      firstName: user.firstName,
      lastName: user.lastName,
      technicalSkills: user.technicalSkills,
      dateOfBirth: user.dateOfBirth,
      bloodGroup:user.bloodGroup,
      gender:user.gender,
    });
  });
};

/**
 * Updates user profile information selectively based on provided fields
 * @param {Object} req - Express request object containing user ID and fields to update
 * @param {Object} res - Express response object
 */
exports.updateUser = (req, res) => {
  console.log("Update request body:", req.body);
  const { id, firstName, lastName, designation, department, jobLocation, technicalSkills, phoneNumber, dateOfBirth, bloodGroup, gender } = req.body;
  const skillsString = technicalSkills ? technicalSkills.join(",") : null;

  const updates = [];
  const values = [];

  if (firstName !== undefined) {
    updates.push("firstName=?");
    values.push(firstName);
  }
  if (lastName !== undefined) {
    updates.push("lastName=?");
    values.push(lastName);
  }
  if (designation !== undefined) {
    updates.push("designation=?");
    values.push(designation);
  }
  if (department !== undefined) {
    updates.push("department=?");
    values.push(department);
  }
  if (jobLocation !== undefined) {
    updates.push("jobLocation=?");
    values.push(jobLocation);
  }
  if (technicalSkills !== undefined) {
    updates.push("technicalSkills=?");
    values.push(skillsString);
  }
  if (phoneNumber !== undefined) {
    updates.push("phoneNumber=?");
    values.push(phoneNumber);
  }
  if (dateOfBirth !== undefined) {
    updates.push("dateOfBirth=?");
    values.push(dateOfBirth);
  }
  if (bloodGroup !== undefined) {
    updates.push("bloodGroup=?");
    values.push(bloodGroup);
  }
  if (gender !== undefined) {
    updates.push("gender=?");
    values.push(gender);
  }

  if (updates.length === 0) {
    return res.status(400).json({ success: false, message: "No fields to update" });
  }

  const query = `UPDATE users SET ${updates.join(", ")} WHERE id=?`;
  values.push(id);
  console.log("Update query:", query);
  console.log("Update values:", values);

  db.query(query, values, (err, result) => {
      if (err) {
          console.error("Update error:", err);
          return res.status(500).json({ success: false, message: "Update failed" });
      }
      console.log("Update result:", result);
      res.json({ success: true, message: "User updated successfully" });
  });
};

/**
 * Updates user's profile photo
 * @param {Object} req - Express request object containing user ID and file upload
 * @param {Object} res - Express response object
 */
exports.updateUserPhoto = (req, res) => {
    const { id } = req.body;
    const photo = req.file ? `/uploads/${req.file.filename}` : null;
  
    if (!id || !photo) {
      return res.status(400).json({ success: false, message: "Invalid request." });
    }
    
    const query = `UPDATE users SET photo = ? WHERE id = ?`;
    db.query(query, [photo, id], (err, result) => {
      if (err) {
        console.error("Error updating photo:", err);
        return res.status(500).json({ success: false, message: "Failed to update photo." });
      }
      res.status(200).json({
        success: true,
        message: "Photo updated successfully.",
        photoUrl: `${req.protocol}://${req.get("host")}${photo}`,
      });
    });
};

/**
 * Retrieves all users for a company based on role
 * @param {Object} req - Express request object containing companyName and role query parameters
 * @param {Object} res - Express response object
 */
exports.getUsers = (req, res) => {
    const { companyName, role } = req.query;

  if (!companyName) {
    return res.status(400).json({ error: 'Company name is required' });
  }
  
  let query;
  const values = [companyName,];

  if (role === 'Manager') {
    query = 'SELECT * FROM users WHERE companyName = ? AND `exists` = 1'; 
  } else {
    query = `SELECT * FROM users WHERE companyName = ? AND (role = 'Employee' OR role = 'Manager' OR role = 'Admin') AND \`exists\` = 1`;
  } 

  db.query(query, values, (err, results) => {
    if (err) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ error: 'Error fetching users' });
    }

    const users = results.map(user => ({
      ...user,
      photo: user.photo ? `${req.protocol}://${req.get('host')}${user.photo}` : null,
      technicalSkills: user.technicalSkills ? user.technicalSkills.split(",") : null
    }));

    res.status(200).json(users);
  });
};


/**
 * Gets user statistics by month for a company and year
 * @param {Object} req - Express request object containing companyName and year query parameters
 * @param {Object} res - Express response object
 */
exports.getUsersByMonth = (req, res) => {
  const { companyName,year } = req.query;

  if (!companyName|| !year) {
    return res.status(400).json({ error: 'Company name is required' });
  }
  const query = `
    SELECT 
      MONTH(created_at) AS month,
      SUM(CASE WHEN \`exists\` = 1 THEN 1 ELSE 0 END) AS employees,
      SUM(CASE WHEN \`exists\` = 0 THEN 1 ELSE 0 END) AS deletedemployees
    FROM users
    WHERE companyName = ? AND YEAR(created_at) = ?
    GROUP BY MONTH(created_at)
  `;

  db.query(query, [companyName,year], (err, results) => {
    if (err) {
      console.error('Database query error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
};

/**
 * Gets user distribution by location for a company and year
 * @param {Object} req - Express request object containing companyName and year query parameters
 * @param {Object} res - Express response object
 */
exports.getUsersByLocation = (req, res) => {
  const { companyName,year } = req.query;

    if (!companyName|| !year) {
      return res.status(400).json({ error: 'Company name is required' });
    }
  
    const query = `
      SELECT jobLocation AS locationName, COUNT(*) AS locations 
      FROM users 
      WHERE companyName = ? AND \`exists\` = 1 AND YEAR(created_at) = ?
      GROUP BY jobLocation
    `;
  
    db.query(query, [companyName, year], (err, results) => {
      if (err) {
        console.error('Database query error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(results);
    });
};

/**
 * Gets user distribution by gender for a company and year
 * @param {Object} req - Express request object containing companyName and year query parameters
 * @param {Object} res - Express response object
 */
exports.getUsersByGenders = (req, res) => {
    const { companyName, year } = req.query;

    if (!companyName || !year ) {
      return res.status(400).json({ error: 'Company name is required' });
    }
  
    const query = `
      SELECT gender AS genderName, COUNT(*) AS genders 
      FROM users 
      WHERE companyName = ? AND \`exists\` = 1 AND YEAR(created_at) = ?
      GROUP BY gender
    `;
  
    db.query(query, [companyName,year], (err, results) => {
      if (err) {
        console.error('Database query error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(results);
    });
};

/**
 * Gets user distribution by department for a company and year
 * @param {Object} req - Express request object containing companyName and year query parameters
 * @param {Object} res - Express response object
 */
exports.getUsersByDepartments = (req, res) => {
    const { companyName, year } = req.query;

    if (!companyName || !year) {
      return res.status(400).json({ error: 'Company name is required' });
    }
  
    const query = `
      SELECT department AS departmentName, COUNT(*) AS indepartment 
      FROM users 
      WHERE companyName = ? AND \`exists\` = 1 AND YEAR(created_at) = ?
      GROUP BY department
    `;
  
    db.query(query, [companyName, year], (err, results) => {
      if (err) {
        console.error('Database query error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(results);
    });
};

/**
 * Updates detailed user information including optional photo upload
 * @param {Object} req - Express request object containing user ID in params and update details in body
 * @param {Object} res - Express response object
 */
exports.updateUserDetails = (req, res) => {
  const { id } = req.params;
  const { firstName, lastName, companyName, role, gender, designation, email, phoneNumber, department, bloodGroup, technicalSkills, dateOfBirth,jobLocation} = req.body;
  const photo = req.file ? `/uploads/${req.file.filename}` : null;
  
  const query = `UPDATE users SET firstName = ?, lastName = ?, companyName = ?, role = ?, gender = ?, designation = ?, email = ?, phoneNumber = ?, department= ?, bloodGroup = ?, technicalSkills = ?, dateOfBirth = ?, jobLocation = ?, photo = COALESCE(?, photo) WHERE id = ?`;
  const values = [firstName, lastName, companyName, role, gender,  designation, email, phoneNumber, department, bloodGroup, technicalSkills, dateOfBirth,jobLocation, photo, id];

  db.query(query, values, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(200).json({ message: 'User updated successfully!' });
  });
};

/**
 * Toggles user's active status (exists field)
 * @param {Object} req - Express request object containing user ID in params
 * @param {Object} res - Express response object
 */
exports.toggleUserExists = (req, res) => {
  const { id } = req.params;
  
  db.query('SELECT `exists` FROM users WHERE id = ?', [id], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const newExists = results[0].exists ? 0 : 1;
    db.query('UPDATE users SET `exists` = ? WHERE id = ?', [newExists, id], (err, result) => {
      if (err) {
        console.error('Error toggling user:', err);
        return res.status(500).json({ success: false, message: 'Failed to update user status' });
      }
      res.json({ success: true, message: 'User status updated successfully' });
    });
  });
};

/**
 * Generates the next employee ID for a company
 * @param {Object} req - Express request object containing companyName query parameter
 * @param {Object} res - Express response object
 */
exports.getNextEmployeeId = (req, res) => {
  const { companyName } = req.query;
  const company = companyName || 'MindNerves';

  const getLastEmployeeQuery = `
    SELECT employeeId FROM users WHERE companyName = ? ORDER BY employeeId DESC LIMIT 1
  `;
  db.query(getLastEmployeeQuery, [company], (err, results) => {
    if (err) {
      console.error('MySQL error:', err);
      // Return default employee ID if database error
      const prefix = company.slice(0, 2).toUpperCase();
      const newEmployeeId = `${prefix}001`;
      return res.status(200).json({ employeeId: newEmployeeId });
    }

    let newEmployeeId;
    if (results.length > 0) {
      const lastEmployeeId = results[0].employeeId;
      const prefix = lastEmployeeId.slice(0, 2);
      const number = parseInt(lastEmployeeId.slice(2)) + 1;
      newEmployeeId = `${prefix}${number.toString().padStart(3, '0')}`;
    } else {
      const prefix = company.slice(0, 2).toUpperCase();
      newEmployeeId = `${prefix}001`;
    }

    res.status(200).json({ employeeId: newEmployeeId });
  });
};

/**
 * Retrieves a list of active users for a company
 * @param {Object} req - Express request object containing companyName query parameter
 * @param {Object} res - Express response object
 */
exports.getUsersList = (req, res) => {
  const { companyName } = req.query;

  if (!companyName) {
    return res.status(400).json({ error: 'Company name is required' });
  }

  const query = 'SELECT * FROM users WHERE companyName = ? AND `exists` = 1';
  const values = [companyName];

  db.query(query, values, (err, results) => {
    if (err) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ error: 'Error fetching users' });
    }

    const users = results.map(user => ({
      ...user,
      photo: user.photo ? `${req.protocol}://${req.get('host')}${user.photo}` : null,
      technicalSkills: user.technicalSkills ? user.technicalSkills.split(",") : null
    }));

    res.status(200).json(users);
  });
};

