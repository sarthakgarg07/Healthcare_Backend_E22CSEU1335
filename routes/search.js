const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/search/patients - Advanced patient search
router.get('/patients', async (req, res) => {
  try {
    const { q, specialization, age_min, age_max, sort_by = 'name', order = 'asc' } = req.query;
    const created_by = req.user.id;

    let query = `
      SELECT DISTINCT p.*, 
             STRING_AGG(DISTINCT d.specialization, ', ') as assigned_specializations
      FROM patients p
      LEFT JOIN patient_doctor_mappings pdm ON p.id = pdm.patient_id
      LEFT JOIN doctors d ON pdm.doctor_id = d.id
      WHERE p.created_by = $1
    `;
    const params = [created_by];
    let paramCount = 1;

    // Search by name or email
    if (q) {
      paramCount++;
      query += ` AND (p.name ILIKE $${paramCount} OR p.email ILIKE $${paramCount})`;
      params.push(`%${q}%`);
    }

    // Filter by doctor specialization
    if (specialization) {
      paramCount++;
      query += ` AND d.specialization ILIKE $${paramCount}`;
      params.push(`%${specialization}%`);
    }

    // Filter by age range
    if (age_min || age_max) {
      if (age_min) {
        paramCount++;
        query += ` AND EXTRACT(YEAR FROM AGE(p.date_of_birth)) >= $${paramCount}`;
        params.push(parseInt(age_min));
      }
      if (age_max) {
        paramCount++;
        query += ` AND EXTRACT(YEAR FROM AGE(p.date_of_birth)) <= $${paramCount}`;
        params.push(parseInt(age_max));
      }
    }

    query += ` GROUP BY p.id`;

    // Sorting
    const validSortFields = ['name', 'email', 'created_at', 'date_of_birth'];
    const sortField = validSortFields.includes(sort_by) ? sort_by : 'name';
    const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    query += ` ORDER BY p.${sortField} ${sortOrder}`;

    const result = await pool.query(query, params);

    res.json({
      success: true,
      message: 'Search completed successfully',
      data: result.rows,
      count: result.rows.length,
      filters: {
        query: q,
        specialization,
        age_min,
        age_max,
        sort_by: sortField,
        order: sortOrder
      }
    });
  } catch (error) {
    console.error('Search patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during search'
    });
  }
});

// GET /api/search/doctors - Advanced doctor search
router.get('/doctors', async (req, res) => {
  try {
    const { q, specialization, experience_min, experience_max, sort_by = 'name', order = 'asc' } = req.query;

    let query = `
      SELECT d.*, 
             COUNT(pdm.id) as patient_count
      FROM doctors d
      LEFT JOIN patient_doctor_mappings pdm ON d.id = pdm.doctor_id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 0;

    // Search by name, email, or specialization
    if (q) {
      paramCount++;
      query += ` AND (d.name ILIKE $${paramCount} OR d.email ILIKE $${paramCount} OR d.specialization ILIKE $${paramCount})`;
      params.push(`%${q}%`);
    }

    // Filter by specialization
    if (specialization) {
      paramCount++;
      query += ` AND d.specialization ILIKE $${paramCount}`;
      params.push(`%${specialization}%`);
    }

    // Filter by experience range
    if (experience_min) {
      paramCount++;
      query += ` AND d.experience_years >= $${paramCount}`;
      params.push(parseInt(experience_min));
    }
    if (experience_max) {
      paramCount++;
      query += ` AND d.experience_years <= $${paramCount}`;
      params.push(parseInt(experience_max));
    }

    query += ` GROUP BY d.id`;

    // Sorting
    const validSortFields = ['name', 'specialization', 'experience_years', 'created_at'];
    const sortField = validSortFields.includes(sort_by) ? sort_by : 'name';
    const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    query += ` ORDER BY d.${sortField} ${sortOrder}`;

    const result = await pool.query(query, params);

    res.json({
      success: true,
      message: 'Search completed successfully',
      data: result.rows,
      count: result.rows.length,
      filters: {
        query: q,
        specialization,
        experience_min,
        experience_max,
        sort_by: sortField,
        order: sortOrder
      }
    });
  } catch (error) {
    console.error('Search doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during search'
    });
  }
});

// GET /api/search/global - Global search across all entities
router.get('/global', async (req, res) => {
  try {
    const { q } = req.query;
    const created_by = req.user.id;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const searchTerm = `%${q}%`;

    // Search patients
    const patientsQuery = `
      SELECT 'patient' as type, id, name, email, created_at
      FROM patients 
      WHERE created_by = $1 AND (name ILIKE $2 OR email ILIKE $2)
      LIMIT 5
    `;
    const patientsResult = await pool.query(patientsQuery, [created_by, searchTerm]);

    // Search doctors
    const doctorsQuery = `
      SELECT 'doctor' as type, id, name, email, specialization, created_at
      FROM doctors 
      WHERE name ILIKE $1 OR email ILIKE $1 OR specialization ILIKE $1
      LIMIT 5
    `;
    const doctorsResult = await pool.query(doctorsQuery, [searchTerm]);

    res.json({
      success: true,
      message: 'Global search completed successfully',
      data: {
        patients: patientsResult.rows,
        doctors: doctorsResult.rows,
        total_results: patientsResult.rows.length + doctorsResult.rows.length
      }
    });
  } catch (error) {
    console.error('Global search error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during global search'
    });
  }
});

module.exports = router;
